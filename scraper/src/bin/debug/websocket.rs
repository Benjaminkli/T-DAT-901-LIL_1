use futures::{SinkExt, StreamExt};
use tokio_stream::wrappers::BroadcastStream;

#[cfg(debug_assertions)]
pub async fn handle_websocket(ws: warp::ws::WebSocket, tx: tokio::sync::broadcast::Sender<String>) {
    let (mut ws_tx, _ws_rx) = ws.split();
    let mut rx = BroadcastStream::new(tx.subscribe());

    // Envoyer les mises à jour aux clients
    while let Some(Ok(msg)) = rx.next().await {
        if let Err(e) = ws_tx.send(warp::ws::Message::text(msg)).await {
            tracing::error!("WebSocket send error: {}", e);
            break;
        }
    }
}
