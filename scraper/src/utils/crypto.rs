use std::collections::BTreeSet;

use blake3::Hasher;

pub fn encrypt_article_id(article_id: &str) -> String {
    let mut hasher = Hasher::new();
    hasher.update(article_id.as_bytes());
    hasher.finalize().to_hex().to_string()
}

pub fn hash_article(
    title: &String,
    content: &String,
    categories: &Vec<String>,
    summary: &String,
    tags: &Vec<String>,
    tickers: &Vec<String>,
    authors: &Vec<String>,
) -> String {
    let mut hasher = Hasher::new();

    hasher.update(title.as_bytes());
    hasher.update(content.as_bytes());

    for category in BTreeSet::from_iter(categories.iter().cloned()) {
        hasher.update(category.as_bytes());
    }
    hasher.update(summary.as_bytes());
    for tag in BTreeSet::from_iter(tags.iter().cloned()) {
        hasher.update(tag.as_bytes());
    }
    for ticker in BTreeSet::from_iter(tickers.iter().cloned()) {
        hasher.update(ticker.as_bytes());
    }
    for author in BTreeSet::from_iter(authors.iter().cloned()) {
        hasher.update(author.as_bytes());
    }

    hasher.finalize().to_hex().to_string()
}
#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_encrypt_article_id_consistency() {
        let id = "article123";
        let hash1 = encrypt_article_id(id);
        let hash2 = encrypt_article_id(id);
        assert_eq!(hash1, hash2, "Hash should be consistent for same input");
    }

    #[test]
    fn test_encrypt_article_id_different_inputs() {
        let id1 = "article123";
        let id2 = "article456";
        let hash1 = encrypt_article_id(id1);
        let hash2 = encrypt_article_id(id2);
        assert_ne!(
            hash1, hash2,
            "Different inputs should produce different hashes"
        );
    }

    #[test]
    fn test_hash_article_consistency() {
        let title = String::from("Title");
        let content = String::from("Content");
        let categories = vec![String::from("cat1"), String::from("cat2")];
        let summary = String::from("Summary");
        let tags = vec![String::from("tag1")];
        let tickers = vec![String::from("TICK1")];
        let authors = vec![String::from("Author1")];

        let hash1 = hash_article(
            &title,
            &content,
            &categories,
            &summary,
            &tags,
            &tickers,
            &authors,
        );
        let hash2 = hash_article(
            &title,
            &content,
            &categories,
            &summary,
            &tags,
            &tickers,
            &authors,
        );
        assert_eq!(
            hash1, hash2,
            "Hash should be consistent for same article data"
        );
    }

    #[test]
    fn test_hash_article_different_titles() {
        let title1 = String::from("Title1");
        let title2 = String::from("Title2");
        let content = String::from("Content");
        let categories = vec![];
        let summary = String::from("Summary");
        let tags = vec![];
        let tickers = vec![];
        let authors = vec![];

        let hash1 = hash_article(
            &title1,
            &content,
            &categories,
            &summary,
            &tags,
            &tickers,
            &authors,
        );
        let hash2 = hash_article(
            &title2,
            &content,
            &categories,
            &summary,
            &tags,
            &tickers,
            &authors,
        );
        assert_ne!(
            hash1, hash2,
            "Different titles should produce different hashes"
        );
    }

    #[test]
    fn test_hash_article_tags_sorted() {
        let title = String::from("Title");
        let content = String::from("Content");
        let categories = vec![];
        let summary = String::from("Summary");
        let tags1 = vec![String::from("tag2"), String::from("tag1")];
        let tags2 = vec![String::from("tag1"), String::from("tag2")];
        let tickers = vec![];
        let authors = vec![];

        let hash1 = hash_article(
            &title,
            &content,
            &categories,
            &summary,
            &tags1,
            &tickers,
            &authors,
        );
        let hash2 = hash_article(
            &title,
            &content,
            &categories,
            &summary,
            &tags2,
            &tickers,
            &authors,
        );
        assert_eq!(hash1, hash2, "Tags order should not affect the hash");
    }

    #[test]
    fn test_hash_article_categories_affect_hash() {
        let title = String::from("Title");
        let content = String::from("Content");
        let categories1 = vec![String::from("cat1")];
        let categories2 = vec![String::from("cat2")];
        let summary = String::from("Summary");
        let tags = vec![];
        let tickers = vec![];
        let authors = vec![];

        let hash1 = hash_article(
            &title,
            &content,
            &categories1,
            &summary,
            &tags,
            &tickers,
            &authors,
        );
        let hash2 = hash_article(
            &title,
            &content,
            &categories2,
            &summary,
            &tags,
            &tickers,
            &authors,
        );
        assert_ne!(
            hash1, hash2,
            "Different categories should produce different hashes"
        );
    }

    #[test]
    fn test_hash_article_authors_affect_hash() {
        let title = String::from("Title");
        let content = String::from("Content");
        let categories = vec![];
        let summary = String::from("Summary");
        let tags = vec![];
        let tickers = vec![];
        let authors1 = vec![String::from("Author1")];
        let authors2 = vec![String::from("Author2")];

        let hash1 = hash_article(
            &title,
            &content,
            &categories,
            &summary,
            &tags,
            &tickers,
            &authors1,
        );
        let hash2 = hash_article(
            &title,
            &content,
            &categories,
            &summary,
            &tags,
            &tickers,
            &authors2,
        );
        assert_ne!(
            hash1, hash2,
            "Different authors should produce different hashes"
        );
    }

    #[test]
    fn test_hash_article_tickers_affect_hash() {
        let title = String::from("Title");
        let content = String::from("Content");
        let categories = vec![];
        let summary = String::from("Summary");
        let tags = vec![];
        let tickers1 = vec![String::from("TICK1")];
        let tickers2 = vec![String::from("TICK2")];
        let authors = vec![];

        let hash1 = hash_article(
            &title,
            &content,
            &categories,
            &summary,
            &tags,
            &tickers1,
            &authors,
        );
        let hash2 = hash_article(
            &title,
            &content,
            &categories,
            &summary,
            &tags,
            &tickers2,
            &authors,
        );
        assert_ne!(
            hash1, hash2,
            "Different tickers should produce different hashes"
        );
    }

    #[test]
    fn test_hash_article_empty_fields() {
        let title = String::new();
        let content = String::new();
        let categories = vec![];
        let summary = String::new();
        let tags = vec![];
        let tickers = vec![];
        let authors = vec![];

        let hash1 = hash_article(
            &title,
            &content,
            &categories,
            &summary,
            &tags,
            &tickers,
            &authors,
        );
        let hash2 = hash_article(
            &title,
            &content,
            &categories,
            &summary,
            &tags,
            &tickers,
            &authors,
        );
        assert_eq!(hash1, hash2, "Hash should be consistent for empty fields");
    }
}
