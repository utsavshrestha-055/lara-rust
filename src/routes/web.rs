use laravel::prelude::*;

use crate::http::handlers::{products, welcome};

pub fn routes(route: &mut Router) {
    route.get("/", welcome::show);

    route.get("/products", products::index);
    route.get("/products/create", products::create);
    route.post("/products", products::store);
    route.get("/products/{product}/edit", products::edit);
    route.put("/products/{product}", products::update_product);
    route.delete("/products/{product}", products::destroy);

    route.fallback(async || laravel::abort(404));
}
