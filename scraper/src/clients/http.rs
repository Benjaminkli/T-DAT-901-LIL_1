use once_cell::sync::Lazy;
use reqwest::{Client, header};

pub static HTTP_CLIENT: Lazy<Client> = Lazy::new(|| {
    let mut headers = header::HeaderMap::new();
    headers.insert(header::ACCEPT, "text/html".parse().unwrap());
    headers.insert(header::CONNECTION, "keep-alive".parse().unwrap());

    Client::builder()
    .user_agent("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36")
    .timeout(std::time::Duration::from_secs(10))
    .redirect(reqwest::redirect::Policy::limited(5))
    .pool_idle_timeout(std::time::Duration::from_secs(30))
    .pool_max_idle_per_host(10)
    .tcp_nodelay(true)
    .default_headers(headers)
    .build()
    .unwrap_or_else(|e| panic!("Failed to build HTTP client: {}", e))
});
