use headless_chrome::{Browser, LaunchOptionsBuilder, Tab};
use once_cell::sync::Lazy;
use std::sync::Arc;
use tokio::sync::{OwnedSemaphorePermit, Semaphore};

use crate::configs::CONFIG;

pub static BROWSER_POOL: Lazy<Arc<BrowserPool>> = Lazy::new(|| {
    let options = LaunchOptionsBuilder::default()
        .sandbox(false)
        .headless(true)
        .build()
        .expect("Failed to build Chrome launch options");

    let browser = Browser::new(options).expect("Failed to launch headless browser");
    Arc::new(BrowserPool::new(browser, CONFIG.max_tabs))
});

pub struct BrowserPool {
    browser: Browser,
    semaphore: Arc<Semaphore>,
}

impl BrowserPool {
    pub fn new(browser: Browser, max_tabs: usize) -> Self {
        Self {
            browser,
            semaphore: Arc::new(Semaphore::new(max_tabs)),
        }
    }

    pub async fn acquire_tab(&self) -> BrowserTabGuard {
        let permit: OwnedSemaphorePermit = self
            .semaphore
            .clone()
            .acquire_owned()
            .await
            .expect("Failed to acquire semaphore permit");

        let tab: Arc<Tab> = self.browser.new_tab().expect("Failed to create tab");

        BrowserTabGuard {
            tab,
            _permit: permit,
        }
    }
}

pub struct BrowserTabGuard {
    tab: Arc<Tab>,
    _permit: OwnedSemaphorePermit,
}

impl BrowserTabGuard {
    pub fn tab(&self) -> &Arc<Tab> {
        &self.tab
    }
}

impl Drop for BrowserTabGuard {
    fn drop(&mut self) {
        let _ = self.tab.close(false);
    }
}
