const REGIONS = {
  SPB: "Санкт-Петербург",
  MSK: "Москва",
  KRD: "Краснодар",
};

const catalog = [
  { id: 1, name: "Утеплитель Роквул Скандик 50 мм", category: "Утеплитель", unit: "м²", prices: { SPB: 1075, MSK: 1100, KRD: 950 } },
  { id: 2, name: "Утеплитель Кнауф ТеплоКНАУФ 50 мм", category: "Утеплитель", unit: "м²", prices: { SPB: 860, MSK: 900, KRD: 1300 } },
  { id: 3, name: "Утеплитель Пеноплекс Комфорт 50 мм", category: "Утеплитель", unit: "м²", prices: { SPB: 720, MSK: 750, KRD: 690 } },
  { id: 4, name: "Газобетон СК D400 100×250×625 мм", category: "Газобетон", unit: "шт.", prices: { SPB: 450, MSK: 430, KRD: 420 } },
  { id: 5, name: "Газобетон ЛСР D400 100×250×625 мм", category: "Газобетон", unit: "шт.", prices: { SPB: 580, MSK: 550, KRD: 580 } },
  { id: 6, name: "Газобетон Ytong D500 200×250×625 мм", category: "Газобетон", unit: "шт.", prices: { SPB: 680, MSK: 660, KRD: 700 } },
  { id: 7, name: "Кирпич рядовой М150 одинарный", category: "Кирпич", unit: "шт.", prices: { SPB: 18, MSK: 20, KRD: 15 } },
  { id: 8, name: "Кирпич облицовочный Lode Janka", category: "Кирпич", unit: "шт.", prices: { SPB: 55, MSK: 58, KRD: 62 } },
  { id: 9, name: "Кирпич клинкерный Muhr Kohlebrand", category: "Кирпич", unit: "шт.", prices: { SPB: 120, MSK: 115, KRD: 130 } },
  { id: 10, name: "Цемент Lafarge ЦЕМ I 42,5Н (50 кг)", category: "Цемент", unit: "мешок", prices: { SPB: 520, MSK: 500, KRD: 480 } },
  { id: 11, name: "Цемент Holcim ЦЕМ II 32,5Н (50 кг)", category: "Цемент", unit: "мешок", prices: { SPB: 390, MSK: 370, KRD: 360 } },
  { id: 12, name: "Цемент Евроцемент ЦЕМ I 52,5Н (50 кг)", category: "Цемент", unit: "мешок", prices: { SPB: 680, MSK: 650, KRD: 710 } },
  { id: 13, name: "Металлочерепица Grand Line Classic 0.5 мм", category: "Кровля", unit: "м²", prices: { SPB: 650, MSK: 620, KRD: 590 } },
  { id: 14, name: "Профнастил С-21 0.5 мм", category: "Кровля", unit: "м²", prices: { SPB: 420, MSK: 400, KRD: 380 } },
  { id: 15, name: "Мягкая кровля Технониколь Шинглас Кантри", category: "Кровля", unit: "м²", prices: { SPB: 890, MSK: 870, KRD: 920 } },
];

module.exports = { catalog, REGIONS };
