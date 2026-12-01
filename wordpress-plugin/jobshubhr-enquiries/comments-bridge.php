<?php
/** Authenticated, moderated native WordPress comment bridge. */
if ( ! defined( 'ABSPATH' ) ) { exit; }

const JOBSHUBHR_COMMENTS_CAP = 'submit_jobshubhr_comments';
const JOBSHUBHR_COMMENTS_SCHEMA = '1';

function jobshubhr_comment_keys_table() { global $wpdb; return $wpdb->prefix . 'jobshubhr_comment_keys'; }
function jobshubhr_comments_schema() {
 global $wpdb;
 require_once ABSPATH . 'wp-admin/includes/upgrade.php';
 $table = jobshubhr_comment_keys_table();
 $collate = $wpdb->get_charset_collate();
 dbDelta( "CREATE TABLE $table (
  request_key char(64) NOT NULL,
  payload_hash char(64) NOT NULL,
  comment_id bigint(20) unsigned NOT NULL DEFAULT 0,
  created_at datetime NOT NULL,
  PRIMARY KEY  (request_key)
 ) $collate;" );
 $indexes = $wpdb->get_results( "SHOW INDEX FROM $table", ARRAY_A );
 foreach ( (array) $indexes as $index ) {
  if ( 'PRIMARY' === $index['Key_name'] && 'request_key' === $index['Column_name'] ) { update_option( 'jobshubhr_comments_schema', JOBSHUBHR_COMMENTS_SCHEMA, false ); return; }
 }
}
register_activation_hook( __DIR__ . '/jobshubhr-enquiries.php', 'jobshubhr_comments_schema' );
add_action( 'admin_init', function () { if ( get_option( 'jobshubhr_comments_schema' ) !== JOBSHUBHR_COMMENTS_SCHEMA ) { jobshubhr_comments_schema(); } } );
add_action( 'rest_api_init', function () {
 register_rest_route( 'jobshubhr/v1', '/comments', array( 'methods' => 'POST', 'permission_callback' => function () { return current_user_can( JOBSHUBHR_COMMENTS_CAP ); }, 'callback' => 'jobshubhr_receive_comment' ) );
} );

function jobshubhr_comment_limit( $scope, $email = '' ) {
 $request = new WP_REST_Request( 'POST' );
 $request->set_header( 'Content-Type', 'application/json' );
 $request->set_body( wp_json_encode( array( 'scope' => $scope, 'email' => $email ) ) );
 return jobshubhr_limit_request( $request, 'comment' );
}

function jobshubhr_comment_error( $code, $status ) { return new WP_Error( $code, 'Request could not be completed.', array( 'status' => $status ) ); }
function jobshubhr_receive_comment( WP_REST_Request $request ) {
 global $wpdb;
 $global = jobshubhr_comment_limit( 'global' );
 if ( is_wp_error( $global ) || 200 !== $global->get_status() ) { return $global; }
 if ( get_option( 'jobshubhr_comments_schema' ) !== JOBSHUBHR_COMMENTS_SCHEMA ) { return jobshubhr_comment_error( 'storage_unavailable', 503 ); }
 if ( strlen( $request->get_body() ) > 16384 ) { return jobshubhr_comment_error( 'too_large', 413 ); }
 if ( ! preg_match( '#^application/json(?:\s*;|$)#i', $request->get_header( 'content-type' ) ) ) { return jobshubhr_comment_error( 'unsupported_media_type', 415 ); }
 $data = $request->get_json_params();
 if ( is_array( $data ) && isset( $data['email'] ) && is_string( $data['email'] ) && strlen( $data['email'] ) <= 254 && trim( $data['email'] ) !== '' ) {
  $email_limit = jobshubhr_comment_limit( 'email', $data['email'] );
  if ( is_wp_error( $email_limit ) || 200 !== $email_limit->get_status() ) { return $email_limit; }
 }
 $key = $request->get_header( 'Idempotency-Key' );
 if ( ! preg_match( '/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i', $key ) ) { return jobshubhr_comment_error( 'invalid_key', 400 ); }
 if ( ! is_array( $data ) || array_diff( array_keys( $data ), array( 'post', 'name', 'email', 'website', 'comment' ) ) || ! isset( $data['post'], $data['name'], $data['email'], $data['comment'] ) || ! is_int( $data['post'] ) ) { return jobshubhr_comment_error( 'invalid_data', 422 ); }
 foreach ( array( 'name', 'email', 'comment' ) as $field ) { if ( ! is_string( $data[ $field ] ) ) { return jobshubhr_comment_error( 'invalid_data', 422 ); } $data[ $field ] = trim( $data[ $field ] ); }
 $website = isset( $data['website'] ) && is_string( $data['website'] ) ? trim( $data['website'] ) : '';
 if ( isset( $data['website'] ) && ! is_string( $data['website'] ) ) { return jobshubhr_comment_error( 'invalid_data', 422 ); }
 $url = $website ? wp_parse_url( $website ) : array();
 if ( ! $data['name'] || mb_strlen( $data['name'] ) > 120 || preg_match( '/[\r\n]/', $data['name'] . $data['email'] ) || ! is_email( $data['email'] ) || strlen( $data['email'] ) > 254 || ! $data['comment'] || mb_strlen( $data['comment'] ) > 5000 || strlen( $website ) > 2048 || ( $website && ( ! is_array( $url ) || empty( $url['host'] ) || ! isset( $url['scheme'] ) || ! in_array( strtolower( $url['scheme'] ), array( 'http', 'https' ), true ) || isset( $url['user'] ) || isset( $url['pass'] ) || preg_match( '/[\r\n]/', $website ) ) ) ) { return jobshubhr_comment_error( 'invalid_data', 422 ); }
 $post = get_post( $data['post'] );
 if ( ! $post || 'post' !== $post->post_type || 'publish' !== $post->post_status || ! comments_open( $post ) || get_option( 'comment_registration' ) ) { return jobshubhr_comment_error( 'post_unavailable', 422 ); }
 $table = jobshubhr_comment_keys_table();
 // Both tables must support transactions, otherwise creation cannot be safely retried.
 foreach ( array( $table, $wpdb->comments ) as $transaction_table ) {
  $engine = $wpdb->get_var( $wpdb->prepare( 'SELECT ENGINE FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME=%s', $transaction_table ) );
  if ( 'INNODB' !== strtoupper( (string) $engine ) ) { return jobshubhr_comment_error( 'storage_unavailable', 503 ); }
 }
 $normalized = array( 'post' => $data['post'], 'name' => $data['name'], 'email' => $data['email'], 'website' => $website, 'comment' => $data['comment'] );
 $hash = hash_hmac( 'sha256', wp_json_encode( $normalized ), wp_salt( 'auth' ) );
 $key_hash = hash_hmac( 'sha256', strtolower( $key ), wp_salt( 'auth' ) );
 if ( false === $wpdb->query( 'START TRANSACTION' ) ) { return jobshubhr_comment_error( 'storage_unavailable', 503 ); }
 $inserted = $wpdb->insert( $table, array( 'request_key' => $key_hash, 'payload_hash' => $hash, 'comment_id' => 0, 'created_at' => current_time( 'mysql', true ) ) );
 if ( false === $inserted ) {
  // Locking reads see the committed winning transaction even under REPEATABLE READ.
  $existing = $wpdb->get_row( $wpdb->prepare( "SELECT payload_hash,comment_id FROM $table WHERE request_key=%s FOR UPDATE", $key_hash ) );
  $wpdb->query( 'ROLLBACK' );
  if ( ! $existing || ! $existing->comment_id ) { return jobshubhr_comment_error( 'storage_unavailable', 503 ); }
  if ( ! hash_equals( $existing->payload_hash, $hash ) ) { return jobshubhr_comment_error( 'idempotency_conflict', 409 ); }
  $existing_comment = get_comment( (int) $existing->comment_id );
  if ( ! $existing_comment ) { return jobshubhr_comment_error( 'storage_unavailable', 503 ); }
  return new WP_REST_Response( array( 'status' => '0' === (string) $existing_comment->comment_approved ? 'pending' : 'received' ), 200 );
 }
 // Preserve spam decisions, but never approve a comment submitted through this bridge.
 $moderate = function ( $approved ) { return is_wp_error( $approved ) || in_array( $approved, array( 'spam', 'trash' ), true ) ? $approved : 0; };
 add_filter( 'pre_comment_approved', $moderate, PHP_INT_MAX );
 $comment_id = wp_new_comment( array( 'comment_post_ID' => $data['post'], 'comment_author' => $data['name'], 'comment_author_email' => $data['email'], 'comment_author_url' => $website, 'comment_content' => $data['comment'], 'comment_type' => 'comment', 'user_id' => 0 ), true );
 remove_filter( 'pre_comment_approved', $moderate, PHP_INT_MAX );
 if ( is_wp_error( $comment_id ) || ! $comment_id ) { $wpdb->query( 'ROLLBACK' ); return jobshubhr_comment_error( 'comment_rejected', 422 ); }
 if ( false === $wpdb->update( $table, array( 'comment_id' => $comment_id ), array( 'request_key' => $key_hash ) ) ) { $wpdb->query( 'ROLLBACK' ); return jobshubhr_comment_error( 'storage_unavailable', 503 ); }
 if ( false === $wpdb->query( 'COMMIT' ) ) { return jobshubhr_comment_error( 'storage_unavailable', 503 ); }
 $stored = get_comment( $comment_id );
 return new WP_REST_Response( array( 'status' => $stored && '0' === (string) $stored->comment_approved ? 'pending' : 'received' ), 201 );
}
