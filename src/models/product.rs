use laravel::model::model;
use laravel::numeric::Decimal;
use laravel::time::Timestamp;

#[model]
pub struct Product {
    pub id: i64,
    pub name: String,
    pub price: Decimal,
    pub image: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
