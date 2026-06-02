const catalogGrid = document.querySelector("#catalogGrid");
const template = document.querySelector("#productCardTemplate");
const photoInput = document.querySelector("#photoInput");
const filterButtons = document.querySelectorAll(".filter-button");
const imagePreview = document.querySelector("#imagePreview");
const previewImage = imagePreview.querySelector("img");
const previewLabel = imagePreview.querySelector("span");

let products = Array.isArray(window.catalogProducts) ? window.catalogProducts : [];
let activeFilter = "all";

const sections = [
  { id: "grupo-1", title: "Seccion 01", range: "Prendas 001-024" },
  { id: "grupo-2", title: "Seccion 02", range: "Prendas 025-048" },
  { id: "grupo-3", title: "Seccion 03", range: "Prendas 049-072" },
  { id: "grupo-4", title: "Seccion 04", range: "Prendas 073-099" },
];

function getProductGroup(index) {
  if (index < 24) return "grupo-1";
  if (index < 48) return "grupo-2";
  if (index < 72) return "grupo-3";
  return "grupo-4";
}

function renderCatalog() {
  catalogGrid.innerHTML = "";

  const visibleSections =
    activeFilter === "all" ? sections : sections.filter((section) => section.id === activeFilter);

  visibleSections.forEach((section) => {
    const sectionProducts = products.filter(
      (product) => product.category === section.id && product.image,
    );

    if (!sectionProducts.length) return;

    const sectionEl = document.createElement("section");
    sectionEl.className = "catalog-section";

    const heading = document.createElement("header");
    heading.className = "section-heading";
    heading.innerHTML = `
      <div>
        <p class="section-kicker">${section.range}</p>
        <h2>${section.title}</h2>
      </div>
      <span>${sectionProducts.length} piezas</span>
    `;

    const grid = document.createElement("div");
    grid.className = "catalog-grid";

    sectionProducts.forEach((product) => {
      grid.append(createProductCard(product));
    });

    sectionEl.append(heading, grid);
    catalogGrid.append(sectionEl);
  });
}

function createProductCard(product) {
  const card = template.content.cloneNode(true);
  const imageWrap = card.querySelector(".product-image-wrap");
  const image = card.querySelector(".product-image");

  card.querySelector(".product-name").textContent = product.name;
  card.querySelector(".product-category").textContent = product.categoryLabel ?? "Coleccion";
  card.querySelector(".product-code").textContent = product.code;

  if (product.image) {
    image.src = product.image;
    image.alt = product.name;
    image.addEventListener("error", () => showUnavailableImage(imageWrap, image));
    imageWrap.addEventListener("mouseenter", () => openPreview(product));
    imageWrap.addEventListener("mousemove", movePreview);
    imageWrap.addEventListener("mouseleave", closePreview);
  } else {
    showUnavailableImage(imageWrap, image);
  }

  return card;
}

function showUnavailableImage(imageWrap, image) {
  image.remove();

  if (imageWrap.querySelector(".unavailable-image")) return;

  const placeholder = document.createElement("div");
  placeholder.className = "unavailable-image";
  placeholder.innerHTML = "<span>Imagen no disponible</span>";
  imageWrap.append(placeholder);
}

function openPreview(product) {
  previewImage.src = product.image;
  previewImage.alt = product.name;
  previewLabel.textContent = `${product.name} ${product.code}`;
  imagePreview.classList.add("active");
}

function movePreview(event) {
  const padding = 18;
  const previewWidth = imagePreview.offsetWidth || 360;
  const previewHeight = imagePreview.offsetHeight || 460;
  const maxX = window.innerWidth - previewWidth - padding;
  const maxY = window.innerHeight - previewHeight - padding;
  const x = Math.max(padding, Math.min(event.clientX + 22, maxX));
  const y = Math.max(padding, Math.min(event.clientY + 22, maxY));

  imagePreview.style.transform = `translate(${x}px, ${y}px)`;
}

function closePreview() {
  imagePreview.classList.remove("active");
}

function productFromFile(file, index) {
  const number = String(index + 1).padStart(3, "0");

  return {
    name: `Prenda ${number}`,
    category: getProductGroup(index),
    categoryLabel: "Coleccion",
    code: `#${number}`,
    image: URL.createObjectURL(file),
  };
}

photoInput.addEventListener("change", (event) => {
  const files = [...event.target.files].filter((file) => file.type.startsWith("image/"));

  if (!files.length) return;

  products = files.map(productFromFile);
  activeFilter = "all";

  filterButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.filter === "all");
  });

  renderCatalog();
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    filterButtons.forEach((item) => item.classList.toggle("active", item === button));
    renderCatalog();
  });
});

renderCatalog();
