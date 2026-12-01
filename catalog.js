"use strict";

const get = id => document.getElementById(id);
const query = get("query");
const category = get("category");
const fasting = get("fasting");
const cardList = get("cards");
const detail = get("recipe");

function el(tag, value, className) {
    const node = document.createElement(tag);
    if (value) node.textContent = value;
    if (className) node.className = className;
    return node;
}

function photo(recipe, className, alt) {
    const node = el("img", "", className);
    node.src = recipe.image;
    node.alt = alt;
    if (!className) node.loading = "lazy";
    return node;
}

function section(title, values, ordered) {
    const node = el("section");
    const list = el(ordered ? "ol" : "ul", "", ordered ? "steps" : "");
    for (const value of values) list.append(el("li", value));
    node.append(el("h2", title), list);
    return node;
}

function renderRecipe(recipe) {
    detail.hidden = !recipe;
    get("workspace").className = "workspace " + (recipe ? "has-selection" : "no-selection");
    detail.replaceChildren();
    if (!recipe) return;
    const header = el("header", "", "bar recipe-bar");
    const back = el("a", "Colecție", "button no-print");
    back.href = "#";
    const print = el("button", "Tipărește A4", "no-print");
    print.type = "button";
    print.onclick = () => window.print();
    header.append(back, el("h1", recipe.title), print);
    detail.append(header);
    if (recipe.image) detail.append(photo(recipe, "hero", recipe.title));
    if (recipe.yield) detail.append(el("p", recipe.yield));
    const grid = el("div", "", "recipe-grid");
    grid.append(section("Ingrediente", recipe.ingredients), section("Mod de preparare", recipe.steps, true));
    detail.append(grid);
    if (recipe.variant) {
        const variant = el("section", "", "notes");
        variant.append(el("h2", "Variantă de post"), el("p", recipe.variant));
        detail.append(variant);
    }
    if (recipe.source) {
        const link = el("a", "Videoclipul rețetei");
        link.href = recipe.source;
        detail.append(link);
    }
}

const normalize = value => value.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase("ro");

async function start() {
    const response = await fetch("recipes.json");
    if (!response.ok) throw new Error("Catalog indisponibil");
    const recipes = await response.json();
    category.append(new Option("Toate categoriile", ""));
    for (const item of [...new Set(recipes.map(r => r.category))].sort((a, b) => a.localeCompare(b, "ro"))) {
        category.append(new Option(item, item));
    }

    function renderCatalog() {
        const visible = recipes.filter(r => (!category.value || r.category === category.value)
            && (!fasting.checked || r.fast) && normalize(r.title).includes(normalize(query.value.trim())));
        get("status").textContent = visible.length ? visible.length + " rețete" : "Nicio rețetă găsită.";
        cardList.replaceChildren();
        for (const recipe of visible) {
            const card = el("a", "", "card");
            card.href = "#" + recipe.id;
            card.append(recipe.image ? photo(recipe, "", "") : el("span", "♨", "placeholder"));
            const text = el("div");
            text.append(el("h2", recipe.title), el("p", recipe.category + (recipe.fast ? " · De post" : "")));
            card.append(text);
            cardList.append(card);
        }
    }

    const selectRecipe = () => renderRecipe(recipes.find(r => "#" + r.id === location.hash));
    query.addEventListener("input", renderCatalog);
    category.addEventListener("change", renderCatalog);
    fasting.addEventListener("change", renderCatalog);
    window.addEventListener("hashchange", selectRecipe);
    renderCatalog();
    selectRecipe();
}

start().catch(() => { get("status").textContent = "Catalogul nu s-a putut încărca."; });
