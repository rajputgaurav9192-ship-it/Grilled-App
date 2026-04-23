export type CategoryDish = {
  title: string;
  sub: string;
  time: string;
  query: string;
  image: string;
};

const u = (id: string) =>
  `https://images.unsplash.com/${id}?w=900&q=80&auto=format&fit=crop`;

export const CATEGORY_DISHES: Record<string, CategoryDish[]> = {
  spicy: [
    { title: "Nashville Hot Chicken", sub: "Cayenne crust, pickle, honey", time: "45 min", query: "Nashville hot fried chicken", image: u("photo-1626645738196-c2a7c87a8f9c") },
    { title: "Sichuan Mapo Tofu", sub: "Numbing peppercorn, chili oil", time: "30 min", query: "Sichuan mapo tofu", image: u("photo-1582450871972-ab5ca641643d") },
    { title: "Spicy Tuna Tartare", sub: "Sriracha aioli, sesame, avocado", time: "20 min", query: "spicy tuna tartare", image: u("photo-1579584425555-c3ce17fd4351") },
    { title: "Thai Red Curry Prawns", sub: "Coconut, kaffir lime, basil", time: "25 min", query: "Thai red curry prawns", image: u("photo-1455619452474-d2be8b1e70cd") },
  ],
  sweet: [
    { title: "Crème Brûlée", sub: "Madagascar vanilla, caramel crust", time: "60 min", query: "creme brulee", image: u("photo-1470124182917-cc6e71b22ecc") },
    { title: "Tiramisu", sub: "Espresso ladyfingers, mascarpone", time: "30 min", query: "tiramisu", image: u("photo-1571877227200-a0d98ea607e9") },
    { title: "Pistachio Baklava", sub: "Filo, rose syrup, honey", time: "75 min", query: "pistachio baklava", image: u("photo-1519676867240-f03562e64548") },
    { title: "Strawberry Pavlova", sub: "Crisp meringue, vanilla cream", time: "90 min", query: "strawberry pavlova", image: u("photo-1488477181946-6428a0291777") },
  ],
  vegan: [
    { title: "Wild Mushroom Risotto", sub: "Arborio, porcini, white miso", time: "35 min", query: "vegan mushroom risotto", image: u("photo-1476124369491-e7addf5db371") },
    { title: "Buddha Bowl", sub: "Quinoa, roasted veg, tahini", time: "25 min", query: "vegan buddha bowl", image: u("photo-1512621776951-a57141f2eefd") },
    { title: "Cauliflower Steak", sub: "Chimichurri, smoked almond", time: "30 min", query: "cauliflower steak vegan", image: u("photo-1568901346375-23c9450c58cd") },
    { title: "Coconut Lentil Dahl", sub: "Curry leaf, ginger, lime", time: "40 min", query: "coconut lentil dahl vegan", image: u("photo-1455619452474-d2be8b1e70cd") },
  ],
  comfort: [
    { title: "Mac & Cheese Gratin", sub: "Aged cheddar, gruyère crust", time: "40 min", query: "baked mac and cheese", image: u("photo-1543339308-43e59d6b73a6") },
    { title: "Beef Bourguignon", sub: "Burgundy wine, lardons, pearl onion", time: "180 min", query: "beef bourguignon", image: u("photo-1544025162-d76694265947") },
    { title: "Chicken Pot Pie", sub: "Buttery puff, herb cream", time: "60 min", query: "chicken pot pie", image: u("photo-1535473895227-bdecb20fb157") },
    { title: "Tomato Soup & Grilled Cheese", sub: "San marzano, sourdough", time: "30 min", query: "tomato soup grilled cheese", image: u("photo-1547592180-85f173990554") },
  ],
  italian: [
    { title: "Truffle Tagliatelle", sub: "Black truffle, parmigiano", time: "30 min", query: "truffle tagliatelle", image: u("photo-1551183053-bf91a1d81141") },
    { title: "Osso Buco Milanese", sub: "Veal shank, gremolata, saffron risotto", time: "150 min", query: "osso buco milanese", image: u("photo-1544025162-d76694265947") },
    { title: "Margherita Pizza", sub: "San marzano, fior di latte, basil", time: "25 min", query: "margherita pizza", image: u("photo-1574071318508-1cdbab80d002") },
    { title: "Burrata Caprese", sub: "Heirloom tomato, basil, olio", time: "10 min", query: "burrata caprese", image: u("photo-1608032077018-c9aad9565d29") },
  ],
  asian: [
    { title: "Tonkotsu Ramen", sub: "Pork bone broth, chashu, ajitama", time: "240 min", query: "tonkotsu ramen", image: u("photo-1569718212165-3a8278d5f624") },
    { title: "Korean Bibimbap", sub: "Sesame rice, kimchi, gochujang", time: "40 min", query: "Korean bibimbap", image: u("photo-1553163147-622ab57be1c7") },
    { title: "Vietnamese Pho Bo", sub: "Aromatic beef broth, basil, lime", time: "120 min", query: "Vietnamese pho bo", image: u("photo-1582878826629-29b7ad1cdc43") },
    { title: "Pad Thai", sub: "Tamarind, peanut, lime, prawn", time: "25 min", query: "pad thai", image: u("photo-1559314809-0d155014e29e") },
  ],
  healthy: [
    { title: "Salmon Poke Bowl", sub: "Sushi rice, edamame, avocado", time: "20 min", query: "salmon poke bowl", image: u("photo-1546069901-ba9599a7e63c") },
    { title: "Mediterranean Salad", sub: "Quinoa, feta, olives, mint", time: "15 min", query: "Mediterranean quinoa salad", image: u("photo-1505253758473-96b7015fcd40") },
    { title: "Grilled Chicken & Greens", sub: "Lemon, herbs, baby kale", time: "25 min", query: "grilled chicken kale salad", image: u("photo-1490645935967-10de6ba17061") },
    { title: "Avocado Egg Toast", sub: "Sourdough, chili flake, lime", time: "10 min", query: "avocado toast egg", image: u("photo-1525351484163-7529414344d8") },
  ],
  dessert: [
    { title: "Gold Lava Cake", sub: "Valrhona, edible gold leaf", time: "25 min", query: "molten chocolate lava cake", image: u("photo-1606313564200-e75d5e30476c") },
    { title: "Lemon Tart", sub: "Sablé crust, candied zest", time: "60 min", query: "French lemon tart", image: u("photo-1464195244916-405fa0a82545") },
    { title: "Matcha Cheesecake", sub: "Ceremonial grade, white chocolate", time: "90 min", query: "matcha cheesecake", image: u("photo-1567306226416-28f0efdc88ce") },
    { title: "Affogato", sub: "Vanilla gelato, hot espresso", time: "5 min", query: "affogato espresso", image: u("photo-1497034825429-c343d7c6a68f") },
  ],
  breakfast: [
    { title: "Eggs Benedict", sub: "Hollandaise, ham, English muffin", time: "25 min", query: "eggs benedict", image: u("photo-1608039755401-742074f0548d") },
    { title: "French Toast Brioche", sub: "Maple, berries, mascarpone", time: "20 min", query: "brioche french toast", image: u("photo-1484723091739-30a097e8f929") },
    { title: "Shakshuka", sub: "Tomato, pepper, baked eggs, feta", time: "30 min", query: "shakshuka", image: u("photo-1590412200988-a436970781fa") },
    { title: "Acai Bowl", sub: "Granola, banana, coconut, honey", time: "10 min", query: "acai bowl", image: u("photo-1490474418585-ba9bad8fd0ea") },
  ],
  grill: [
    { title: "Wagyu A5 Steak", sub: "Garlic confit, smoked sea salt", time: "20 min", query: "wagyu a5 steak", image: u("photo-1558030006-450675393462") },
    { title: "Grilled Octopus", sub: "Smoked paprika, lemon, capers", time: "60 min", query: "grilled octopus", image: u("photo-1559847844-5315695dadae") },
    { title: "BBQ Pork Ribs", sub: "Bourbon glaze, slow smoked", time: "240 min", query: "BBQ pork ribs", image: u("photo-1544025162-d76694265947") },
    { title: "Lamb Chops", sub: "Rosemary, garlic, charred lemon", time: "25 min", query: "grilled lamb chops", image: u("photo-1514516345957-556ca7d90a29") },
  ],
};
