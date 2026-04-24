#[cfg(debug_assertions)]
pub fn analyze_error(error_str: &str, html_content: &str) -> String {
    let error_lower = error_str.to_lowercase();
    let html_lower = html_content.to_lowercase();

    // Détecter champs obligatoires manquants
    if error_lower.contains("required fields are empty")
        || error_lower.contains("title and content")
    {
        return "📝 Required fields empty - Title and content could not be extracted (check selectors)"
            .to_string();
    }

    // Détecter sélecteur manquant
    if error_lower.contains("selector") || error_lower.contains("not found") {
        return "🔍 Selector not found - Page structure may have changed".to_string();
    }

    // Détecter Cloudflare
    if html_lower.contains("cloudflare")
        || html_lower.contains("cf-ray")
        || html_lower.contains("checking your browser")
        || html_lower.contains("just a moment")
    {
        return "🛡️ Cloudflare protection detected - Bot detection is blocking the scraper"
            .to_string();
    }

    // Détecter 403 Forbidden
    if error_lower.contains("403") || error_lower.contains("forbidden") {
        return "🚫 403 Forbidden - Access denied by the server (possible bot detection or IP blocking)"
            .to_string();
    }

    // Détecter 404
    if error_lower.contains("404") || error_lower.contains("not found") {
        return "❌ 404 Not Found - URL doesn't exist or has changed".to_string();
    }

    // Détecter timeout
    if error_lower.contains("timeout") || error_lower.contains("timed out") {
        return "⏱️ Timeout - Server took too long to respond".to_string();
    }

    // Détecter erreurs de connexion
    if error_lower.contains("connection") || error_lower.contains("network") {
        return "🌐 Connection error - Network issue or server unreachable".to_string();
    }

    // Détecter captcha
    if html_lower.contains("captcha") || html_lower.contains("recaptcha") {
        return "🤖 CAPTCHA detected - Human verification required".to_string();
    }

    // Détecter erreur de parsing
    if error_lower.contains("parse") || error_lower.contains("invalid") {
        return "⚠️ Parsing error - Data format doesn't match expected structure".to_string();
    }

    // Détecter parser vide
    if error_lower.contains("parser returned no articles") {
        return "📄 Parser returned no articles - Extraction failed completely".to_string();
    }

    // Message par défaut
    format!(
        "❓ Unknown error: {}",
        error_str.chars().take(100).collect::<String>()
    )
}
