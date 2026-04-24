use phf::phf_map;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub enum TickerClass {
    BitCoin,
    Ethereum,
    Solana,
    Ripple,
    Cardano,
    Dogecoin,
    Tether,
    BinanceCoin,
    Avalanche,
    Polkadot,
    Chainlink,
    Polygon,
    Litecoin,
    Shiba,
    Tron,
    Uniswap,
    Stellar,
    Monero,
    EthereumClassic,
    BitcoinCash,
    Cosmos,
    Filecoin,
    Aptos,
    Arbitrum,
    Optimism,
    Near,
    Vechain,
    Algorand,
    InternetComputer,
    Hedera,
    Pepe,
    Sui,
    Stacks,
    Injective,
    Render,
}

static TICKER_MAP: phf::Map<&'static str, TickerClass> = phf_map! {
    // Bitcoin
    "BTC" => TickerClass::BitCoin,
    "XBT" => TickerClass::BitCoin,
    "BITCOIN" => TickerClass::BitCoin,
    "₿" => TickerClass::BitCoin,

    // Ethereum
    "ETH" => TickerClass::Ethereum,
    "ETHEREUM" => TickerClass::Ethereum,
    "ETHER" => TickerClass::Ethereum,
    "Ξ" => TickerClass::Ethereum,

    // Solana
    "SOL" => TickerClass::Solana,
    "SOLANA" => TickerClass::Solana,

    // Ripple
    "XRP" => TickerClass::Ripple,
    "RIPPLE" => TickerClass::Ripple,

    // Cardano
    "ADA" => TickerClass::Cardano,
    "CARDANO" => TickerClass::Cardano,

    // Dogecoin
    "DOGE" => TickerClass::Dogecoin,
    "DOGECOIN" => TickerClass::Dogecoin,
    "Ð" => TickerClass::Dogecoin,

    // Tether
    "USDT" => TickerClass::Tether,
    "USDC" => TickerClass::Tether,
    "TETHER" => TickerClass::Tether,
    "STABLECOIN" => TickerClass::Tether,

    // Binance Coin
    "BNB" => TickerClass::BinanceCoin,
    "BINANCECOIN" => TickerClass::BinanceCoin,
    "BINANCE COIN" => TickerClass::BinanceCoin,

    // Avalanche
    "AVAX" => TickerClass::Avalanche,
    "AVALANCHE" => TickerClass::Avalanche,

    // Polkadot
    "DOT" => TickerClass::Polkadot,
    "POLKADOT" => TickerClass::Polkadot,

    // Chainlink
    "LINK" => TickerClass::Chainlink,
    "CHAINLINK" => TickerClass::Chainlink,

    // Polygon
    "MATIC" => TickerClass::Polygon,
    "POL" => TickerClass::Polygon,
    "POLYGON" => TickerClass::Polygon,

    // Litecoin
    "LTC" => TickerClass::Litecoin,
    "LITECOIN" => TickerClass::Litecoin,
    "Ł" => TickerClass::Litecoin,

    // Shiba Inu
    "SHIB" => TickerClass::Shiba,
    "SHIBA" => TickerClass::Shiba,
    "SHIBA INU" => TickerClass::Shiba,

    // Tron
    "TRX" => TickerClass::Tron,
    "TRON" => TickerClass::Tron,

    // Uniswap
    "UNI" => TickerClass::Uniswap,
    "UNISWAP" => TickerClass::Uniswap,

    // Stellar
    "XLM" => TickerClass::Stellar,
    "STELLAR" => TickerClass::Stellar,

    // Monero
    "XMR" => TickerClass::Monero,
    "MONERO" => TickerClass::Monero,

    // Ethereum Classic
    "ETC" => TickerClass::EthereumClassic,
    "ETHEREUM CLASSIC" => TickerClass::EthereumClassic,

    // Bitcoin Cash
    "BCH" => TickerClass::BitcoinCash,
    "BITCOIN CASH" => TickerClass::BitcoinCash,

    // Cosmos
    "ATOM" => TickerClass::Cosmos,
    "COSMOS" => TickerClass::Cosmos,

    // Filecoin
    "FIL" => TickerClass::Filecoin,
    "FILECOIN" => TickerClass::Filecoin,

    // Aptos
    "APT" => TickerClass::Aptos,
    "APTOS" => TickerClass::Aptos,

    // Arbitrum
    "ARB" => TickerClass::Arbitrum,
    "ARBITRUM" => TickerClass::Arbitrum,

    // Optimism
    "OP" => TickerClass::Optimism,
    "OPTIMISM" => TickerClass::Optimism,

    // Near
    "NEAR" => TickerClass::Near,
    "NEAR PROTOCOL" => TickerClass::Near,

    // VeChain
    "VET" => TickerClass::Vechain,
    "VECHAIN" => TickerClass::Vechain,

    // Algorand
    "ALGO" => TickerClass::Algorand,
    "ALGORAND" => TickerClass::Algorand,

    // Internet Computer
    "ICP" => TickerClass::InternetComputer,
    "INTERNET COMPUTER" => TickerClass::InternetComputer,

    // Hedera
    "HBAR" => TickerClass::Hedera,
    "HEDERA" => TickerClass::Hedera,

    // Pepe
    "PEPE" => TickerClass::Pepe,

    // Sui
    "SUI" => TickerClass::Sui,

    // Stacks
    "STX" => TickerClass::Stacks,
    "STACKS" => TickerClass::Stacks,

    // Injective
    "INJ" => TickerClass::Injective,
    "INJECTIVE" => TickerClass::Injective,

    // Render
    "RNDR" => TickerClass::Render,
    "RENDER" => TickerClass::Render,
};

impl TickerClass {
    pub fn label(&self) -> &'static str {
        match self {
            TickerClass::BitCoin => "Bitcoin",
            TickerClass::Ethereum => "Ethereum",
            TickerClass::Solana => "Solana",
            TickerClass::Ripple => "Ripple",
            TickerClass::Cardano => "Cardano",
            TickerClass::Dogecoin => "Dogecoin",
            TickerClass::Tether => "Tether",
            TickerClass::BinanceCoin => "Binance Coin",
            TickerClass::Avalanche => "Avalanche",
            TickerClass::Polkadot => "Polkadot",
            TickerClass::Chainlink => "Chainlink",
            TickerClass::Polygon => "Polygon",
            TickerClass::Litecoin => "Litecoin",
            TickerClass::Shiba => "Shiba Inu",
            TickerClass::Tron => "Tron",
            TickerClass::Uniswap => "Uniswap",
            TickerClass::Stellar => "Stellar",
            TickerClass::Monero => "Monero",
            TickerClass::EthereumClassic => "Ethereum Classic",
            TickerClass::BitcoinCash => "Bitcoin Cash",
            TickerClass::Cosmos => "Cosmos",
            TickerClass::Filecoin => "Filecoin",
            TickerClass::Aptos => "Aptos",
            TickerClass::Arbitrum => "Arbitrum",
            TickerClass::Optimism => "Optimism",
            TickerClass::Near => "Near Protocol",
            TickerClass::Vechain => "VeChain",
            TickerClass::Algorand => "Algorand",
            TickerClass::InternetComputer => "Internet Computer",
            TickerClass::Hedera => "Hedera",
            TickerClass::Pepe => "Pepe",
            TickerClass::Sui => "Sui",
            TickerClass::Stacks => "Stacks",
            TickerClass::Injective => "Injective",
            TickerClass::Render => "Render",
        }
    }

    pub fn from_texts(texts: &[String]) -> Vec<TickerClass> {
        let mut found = Vec::new();
        let mut seen = std::collections::HashSet::new();

        for text in texts {
            let upper = text.to_uppercase();
            for (key, cls) in TICKER_MAP.entries() {
                if upper.contains(key) && seen.insert(*cls) {
                    found.push(*cls);
                }
            }
        }

        found
    }
}
