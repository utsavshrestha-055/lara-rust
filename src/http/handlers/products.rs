use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::http::UploadedFile;
use laravel::prelude::*;

use crate::models::Product;

#[laravel::input]
#[validate(anyone)]
pub struct NewProduct {
    #[validate(required, max_length(255))]
    pub name: String,
    #[validate(required, min_value(0))]
    pub price: laravel::numeric::Decimal,
    #[validate(required, image, max_kilobytes(5120))]
    pub image: UploadedFile,
}

#[laravel::input]
#[validate(anyone)]
pub struct UpdateProduct {
    #[validate(required, max_length(255))]
    pub name: String,
    #[validate(required, min_value(0))]
    pub price: laravel::numeric::Decimal,
    #[validate(image, max_kilobytes(5120))]
    pub image: Option<UploadedFile>,
}

pub async fn index() -> laravel::Result<Page> {
    let products = Product::query().order_by(Product::id.desc()).get().await?;

    Ok(inertia::render("Products/Index", props! { products }))
}

pub async fn create() -> Page {
    inertia::render("Products/Create", ())
}

pub async fn store(Valid(input): Valid<NewProduct>) -> laravel::Result<Redirect> {
    let image = input.image.store("products").disk("public").await?;
    create!(Product {
        name: input.name,
        price: input.price,
        image,
    })
    .await?;
    Ok(redirect!(index))
}

pub async fn edit(product: Product) -> Page {
    inertia::render("Products/Edit", props! { product })
}

pub async fn update_product(
    product: Product,
    Valid(input): Valid<UpdateProduct>,
) -> laravel::Result<Redirect> {
    let mut product = product;
    let image = match input.image {
        Some(image) => image.store("products").disk("public").await?,
        None => product.image.clone(),
    };
    update!(product {
        name: input.name,
        price: input.price,
        image,
    })
    .await?;
    Ok(redirect!(index))
}

pub async fn destroy(product: Product) -> laravel::Result<Redirect> {
    product.delete().await?;
    Ok(redirect!(index))
}
