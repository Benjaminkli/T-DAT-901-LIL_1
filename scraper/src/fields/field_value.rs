use serde::Serialize;

#[derive(Debug, Clone, PartialEq, Serialize)]
pub enum FieldValue {
    Text(String),
    TextList(Vec<String>),
    Timestamp(i64),
    Metadata(std::collections::HashMap<String, String>),
    None,
}

impl TryFrom<FieldValue> for String {
    type Error = &'static str;

    fn try_from(value: FieldValue) -> Result<Self, Self::Error> {
        match value {
            FieldValue::Text(s) => Ok(s),
            _ => Err("FieldValue is not a Text variant"),
        }
    }
}

impl TryFrom<FieldValue> for Vec<String> {
    type Error = &'static str;

    fn try_from(value: FieldValue) -> Result<Self, Self::Error> {
        match value {
            FieldValue::TextList(v) => Ok(v),
            _ => Err("FieldValue is not a TextList variant"),
        }
    }
}

impl TryFrom<FieldValue> for i64 {
    type Error = &'static str;

    fn try_from(value: FieldValue) -> Result<Self, Self::Error> {
        match value {
            FieldValue::Timestamp(t) => Ok(t),
            _ => Err("FieldValue is not a Timestamp variant"),
        }
    }
}

impl TryFrom<FieldValue> for std::collections::HashMap<String, String> {
    type Error = &'static str;

    fn try_from(value: FieldValue) -> Result<Self, Self::Error> {
        match value {
            FieldValue::Metadata(m) => Ok(m),
            _ => Err("FieldValue is not a Metadata variant"),
        }
    }
}
