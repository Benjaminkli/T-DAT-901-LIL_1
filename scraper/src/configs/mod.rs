use crate::configs::config::Config;
use once_cell::sync::Lazy;

pub mod config;

pub static CONFIG: Lazy<Config> = Lazy::new(|| Config::from_env());
