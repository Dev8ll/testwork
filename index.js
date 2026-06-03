const readline = require("readline");
const fs = require("fs");
const path = require("path");
const { catalog, REGIONS } = require("./catalog");

const c = {
  reset: "\x1b[0m", bold: "\x1b[1m", dim: "\x1b[2m",
  red: "\x1b[31m", green: "\x1b[32m", yellow: "\x1b[33m",
  blue: "\x1b[34m", cyan: "\x1b[36m",
};

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const ask = q => new Promise(r => rl.question(q, r));
const br = () => process.stdout.write("\n");
const sep = () => console.log(`${c.dim}${"─".repeat(56)}${c.reset}`);
const fmt = p => p.toLocaleString("ru-RU") + " ₽";

function groupBy(items, key) {
  return items.reduce((acc, x) => {
    (acc[x[key]] = acc[x[key]] || []).push(x);
    return acc;
  }, {});
}

async function selectRegion() {
  const keys = Object.keys(REGIONS);
  console.log(`\n${c.blue}${c.bold}╔══════════════════════════════════════════════════════╗`);
  console.log(`║        СИСТЕМА ЗАЯВОК СТРОЙМАТЕРИАЛОВ            ║`);
  console.log(`╚══════════════════════════════════════════════════════╝${c.reset}\n`);
  console.log(`${c.cyan}${c.bold}📍 Выберите регион:${c.reset}\n`);
  keys.forEach((k, i) => console.log(`  ${c.yellow}[${i + 1}]${c.reset} ${REGIONS[k]}`));
  br();

  while (true) {
    const n = parseInt((await ask(`${c.bold}Введите номер региона: ${c.reset}`)).trim(), 10);
    if (n >= 1 && n <= keys.length) {
      const code = keys[n - 1];
      console.log(`\n${c.green}✓ Выбран: ${c.bold}${REGIONS[code]}${c.reset}\n`);
      return code;
    }
    console.log(`${c.red}  От 1 до ${keys.length}${c.reset}`);
  }
}

async function selectProduct(region) {
  const groups = groupBy(catalog, "category");
  const items = [];

  console.log(`${c.cyan}${c.bold} Каталог — ${REGIONS[region]}:${c.reset}\n`);
  for (const [cat, list] of Object.entries(groups)) {
    console.log(`  ${c.blue}${c.bold}▌ ${cat.toUpperCase()}${c.reset}`);
    for (const item of list) {
      items.push(item);
      console.log(`    ${c.yellow}[${String(items.length).padStart(2)}]${c.reset} ${item.name}\n         ${c.dim}${item.unit}${c.reset}  ·  ${c.green}${c.bold}${fmt(item.prices[region])}${c.reset}`);
    }
    br();
  }

  while (true) {
    const n = parseInt((await ask(`${c.bold}Введите номер товара: ${c.reset}`)).trim(), 10);
    if (n >= 1 && n <= items.length) return items[n - 1];
    console.log(`${c.red}  От 1 до ${items.length}${c.reset}`);
  }
}

async function selectQty(product) {
  while (true) {
    const qty = parseFloat((await ask(`${c.bold}Количество (${product.unit}): ${c.reset}`)).trim().replace(",", "."));
    if (!isNaN(qty) && qty > 0) return qty;
    console.log(`${c.red}  Введите положительное число${c.reset}`);
  }
}

function printOrder(product, region, qty, label = "Ваш заказ", price = null) {
  const p = price ?? product.prices[region];
  const total = p * qty;
  sep();
  console.log(`\n${c.cyan}${c.bold}${label}${c.reset}\n`);
  console.log(`  Товар  : ${c.bold}${product.name}${c.reset}`);
  console.log(`  Регион : ${REGIONS[region]}`);
  console.log(`  Цена   : ${c.green}${fmt(p)}${c.reset} / ${product.unit}`);
  console.log(`  Кол-во : ${qty} ${product.unit}`);
  sep();
  console.log(`  ${c.bold}ИТОГО  : ${c.green}${fmt(total)}${c.reset}\n`);
  return total;
}

function getRetentionOffer(product, region) {
  const group = catalog.filter(p => p.category === product.category);
  const cheapest = group.reduce((a, b) => a.prices[region] < b.prices[region] ? a : b);
  if (cheapest.id === product.id)
    return { type: "discount", product, discountedPrice: Math.round(product.prices[region] * 0.95) };
  return { type: "alternative", product: cheapest };
}

async function handleRetention(product, region, qty) {
  const offer = getRetentionOffer(product, region);
  br();
  console.log(`${c.yellow}${c.bold}Специальное предложение:${c.reset}\n`);

  if (offer.type === "discount") {
    const dp = offer.discountedPrice;
    console.log(`  Вы выбрали ${c.bold}самый дешёвый товар${c.reset} в категории!\n  Скидка ${c.green}${c.bold}5%${c.reset} специально для вас:\n`);
    const total = printOrder(product, region, qty, "Предложение со скидкой", dp);
    return { product, qty, region, unitPrice: dp, total, offerType: "discount_5pct" };
  }

  const alt = offer.product;
  const saving = (product.prices[region] - alt.prices[region]) * qty;
  console.log(`  Дешевле в категории «${product.category}»:\n  ${c.dim}${fmt(product.prices[region])}${c.reset} → ${c.green}${c.bold}${fmt(alt.prices[region])}${c.reset}  экономия ${c.green}${fmt(saving)}${c.reset}\n`);
  const total = printOrder(alt, region, qty, "Рекомендуемый аналог");
  return { product: alt, qty, region, unitPrice: alt.prices[region], total, offerType: "alternative", originalProductId: product.id };
}

function saveOrder(data) {
  const filename = `order_${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
  const json = {
    orderId: `ORD-${Date.now()}`,
    createdAt: new Date().toISOString(),
    region: { code: data.region, name: REGIONS[data.region] },
    product: { id: data.product.id, name: data.product.name, category: data.product.category, unit: data.product.unit },
    quantity: data.qty,
    unitPrice: data.unitPrice,
    total: data.total,
    offerType: data.offerType || "standard",
    ...(data.originalProductId && { originalProductId: data.originalProductId }),
  };
  fs.writeFileSync(path.join(process.cwd(), filename), JSON.stringify(json, null, 2), "utf-8");
  return filename;
}

async function main() {
  const region = await selectRegion();
  const product = await selectProduct(region);
  console.log(`\n${c.green}✓ ${product.name}${c.reset}\n`);
  const qty = await selectQty(product);
  br();
  printOrder(product, region, qty);

  const yes = (await ask(`${c.bold}Оформляем заявку? (y/n): ${c.reset}`)).trim().toLowerCase();

  if (["y", "yes", "да"].includes(yes)) {
    const f = saveOrder({ product, qty, region, unitPrice: product.prices[region], total: product.prices[region] * qty, offerType: "standard" });
    console.log(`\n${c.green}${c.bold}Заявка оформлена!${c.reset} ${c.dim}${f}${c.reset}\n`);
  } else {
    const offer = await handleRetention(product, region, qty);
    const yes2 = (await ask(`${c.bold}Принять предложение? (y/n): ${c.reset}`)).trim().toLowerCase();
    if (["y", "yes", "да"].includes(yes2)) {
      const f = saveOrder(offer);
      console.log(`\n${c.green}${c.bold}Заявка оформлена!${c.reset} ${c.dim}${f}${c.reset}\n`);
    } else {
      console.log(`\n${c.dim}Заявка не оформлена.${c.reset}\n`);
    }
  }

  rl.close();
}

main().catch(e => { console.error(e.message); rl.close(); process.exit(1); });
