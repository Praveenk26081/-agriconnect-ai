# AgriConnect AI - Entity Relationship (ER) Diagram

This document contains the complete database ER diagram illustrating tables, keys, and relational cardinalities across all 9 AgriConnect AI system modules.

```mermaid
erDiagram
    ROLES ||--o{ PROFILES : "assigned to"
    PROFILES ||--o| FARMERS : "extends"
    PROFILES ||--o| BUYERS : "extends"
    PROFILES ||--o| LABOURS : "extends"
    PROFILES ||--o| EXPERTS : "extends"
    PROFILES ||--o| ADMINS : "extends"

    PROFILES ||--o{ FARMS : "owns"
    FARMS ||--o{ CROPS : "contains"
    CROPS ||--o{ CROP_IMAGES : "has"
    PROFILES ||--o{ DISEASE_REPORTS : "submits"
    CROPS ||--o{ DISEASE_REPORTS : "diagnosed in"

    CATEGORIES ||--o{ PRODUCTS : "classifies"
    PROFILES ||--o{ PRODUCTS : "sells"
    PROFILES ||--o{ ORDERS : "places"
    PRODUCTS ||--o{ ORDERS : "ordered in"
    ORDERS ||--o| PAYMENTS : "paid via"
    PRODUCTS ||--o{ REVIEWS : "reviewed in"

    PROFILES ||--o{ JOBS : "posts"
    JOBS ||--o{ APPLICATIONS : "receives"
    PROFILES ||--o{ APPLICATIONS : "applies"
    PROFILES ||--o{ EQUIPMENT : "owns"
    EQUIPMENT ||--o{ RENTALS : "rented in"

    PROFILES ||--o| FARMER_CARDS : "holds"
    PROFILES ||--o| LABOUR_CARDS : "holds"
    PROFILES ||--o{ EXPENSES : "incurs"
    PROFILES ||--o{ INCOME : "earns"

    PROFILES ||--o{ COMMUNITY_POSTS : "creates"
    COMMUNITY_POSTS ||--o{ COMMENTS : "has"
    COMMUNITY_POSTS ||--o{ LIKES : "receives"
    PROFILES ||--o{ MESSAGES : "sends/receives"

    GOVERNMENT_SCHEMES ||--o{ SUBSIDY_APPLICATIONS : "applied under"
    PROFILES ||--o{ SUBSIDY_APPLICATIONS : "submits"
    PROFILES ||--o{ AI_PREDICTIONS : "requests"
    PROFILES ||--o{ NOTIFICATIONS : "notified via"
    PROFILES ||--o| SETTINGS : "configures"
```

## Relational Summary
1. **Auth & Identity**: `roles`, `profiles`, `farmers`, `buyers`, `labours`, `experts`, `admins`.
2. **Farm & Agronomy**: `farms`, `crops`, `crop_images`, `disease_reports`.
3. **Marketplace & Payments**: `categories`, `products`, `orders`, `payments`, `reviews`.
4. **Labour & Rentals**: `jobs`, `applications`, `equipment`, `rentals`, `farmer_cards`, `labour_cards`.
5. **Finances & Analytics**: `expenses`, `income`, `ai_predictions`, `weather_logs`.
6. **Govt Services & Community**: `government_schemes`, `subsidy_applications`, `community_posts`, `comments`, `likes`, `followers`, `messages`, `notifications`, `settings`.
