#[derive(Hash, Eq, PartialEq, Debug)]
pub enum FieldKey {
    Title,
    Summary,
    Content,
    Authors,
    Categories,
    Tags,
    Tickers,
    Images,
    PublishedAt,
    Metadata,
    // Used internally, not a real field
    ArticleLinks,
}

impl FieldKey {
    pub fn label(&self) -> &'static str {
        match self {
            FieldKey::Title => "Title",
            FieldKey::Summary => "Summary",
            FieldKey::Content => "Content",
            FieldKey::Authors => "Authors",
            FieldKey::Categories => "Categories",
            FieldKey::Tags => "Tags",
            FieldKey::Tickers => "Tickers",
            FieldKey::Images => "Images",
            FieldKey::PublishedAt => "PublishedAt",
            FieldKey::Metadata => "Metadata",
            // Used internally, not a real field
            FieldKey::ArticleLinks => "SHOULD NOT BE USED",
        }
    }
}
