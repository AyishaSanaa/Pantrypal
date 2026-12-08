
"use client";

import { useMemo, useState } from "react";
import { usePantry } from "../context/PantryContext";

const categories = ["Vegetables", "Fruits", "Dairy", "Bakery", "Grains", "Other"];

function getToday() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function daysUntil(date) {
  const today = new Date(getToday() + "T00:00:00");
  const expiry = new Date(date + "T00:00:00");
  return Math.ceil((expiry - today) / 86400000);
}

function dateLabel(date) {
  return new Date(date + "T00:00:00").toLocaleDateString("en-IN", {
    day: "numeric", month: "short", year: "numeric"
  });
}

export default function Home() {
  const {
    items, shoppingList, addItem, updateItem, deleteItem,
    addShoppingItem, toggleShoppingItem, deleteShoppingItem
  } = usePantry();

  const [form, setForm] = useState({
    name: "", category: "Vegetables", quantity: 1, expiry: ""
  });
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [shoppingInput, setShoppingInput] = useState("");
  const [ingredients, setIngredients] = useState("");
  const [recipe, setRecipe] = useState("");
  const [recipeLoading, setRecipeLoading] = useState(false);
  const [recipeError, setRecipeError] = useState("");

  const expiringItems = items.filter(item => {
    const days = daysUntil(item.expiry);
    return days >= 0 && days <= 3;
  });

  const expiredItems = items.filter(item => daysUntil(item.expiry) < 0);

  const filteredItems = useMemo(() => {
    return items.filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = filter === "All" || item.category === filter;
      return matchesSearch && matchesCategory;
    });
  }, [items, search, filter]);

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.expiry) return;

    const data = {
      ...form,
      name: form.name.trim(),
      quantity: Number(form.quantity)
    };

    if (editingId) {
      updateItem(editingId, data);
      setEditingId(null);
    } else {
      addItem(data);
    }

    setForm({ name: "", category: "Vegetables", quantity: 1, expiry: "" });
  }

  function startEdit(item) {
    setEditingId(item.id);
    setForm({
      name: item.name,
      category: item.category,
      quantity: item.quantity,
      expiry: item.expiry
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function getRecipes() {
    const available = ingredients.trim() ||
      items.map(item => item.name).join(", ");

    if (!available) {
      setRecipeError("Add pantry items or enter ingredients first.");
      return;
    }

    setRecipeLoading(true);
    setRecipe("");
    setRecipeError("");

    try {
      const response = await fetch("/api/recipes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ingredients: available })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not generate recipes.");
      }

      setRecipe(data.recipe);
    } catch (error) {
      setRecipeError(error.message);
    } finally {
      setRecipeLoading(false);
    }
  }

  const completedShopping = shoppingList.filter(item => item.completed).length;

  return (
    <main className="min-h-screen bg-[#f7f8f2] text-[#26372c]">
      <nav className="bg-white border-b border-green-100">
        <div className="max-w-7xl mx-auto px-5 md:px-8 py-5 flex justify-between items-center">
          <a href="#" className="flex items-center gap-3">
            <span className="text-3xl">🥑</span>
            <span className="text-2xl font-extrabold tracking-tight text-green-900">PantryPal</span>
          </a>
          <span className="hidden sm:block text-sm text-gray-500">
            Your kitchen, organised.
          </span>
          <span className="bg-green-50 text-green-800 text-sm font-semibold px-4 py-2 rounded-full">
            Smart Pantry
          </span>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-5 md:px-8 py-9">
        <section className="rounded-3xl bg-[#174d35] text-white p-7 md:p-10 mb-8 overflow-hidden relative">
          <div className="relative z-10 max-w-2xl">
            <p className="text-green-200 text-sm font-semibold uppercase tracking-widest mb-3">
              Welcome to your kitchen
            </p>
            <h1 className="text-3xl md:text-5xl font-bold leading-tight">
              Eat fresh. Waste less.
            </h1>
            <p className="text-green-100 mt-4 text-base md:text-lg">
              Keep track of your groceries, watch expiry dates and find something delicious to cook.
            </p>
            <a href="#pantry" className="inline-block mt-6 bg-white text-green-900 font-semibold px-6 py-3 rounded-xl hover:bg-green-50 transition">
              View my pantry →
            </a>
          </div>
          <div className="absolute right-8 bottom-0 text-[120px] md:text-[170px] opacity-20">
            🥬
          </div>
        </section>

        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-9">
          {[
            { label: "Total food items", value: items.length, icon: "🧺" },
            { label: "Expiring soon", value: expiringItems.length, icon: "⏰" },
            { label: "Expired items", value: expiredItems.length, icon: "⚠️" },
            { label: "Shopping tasks done", value: `${completedShopping}/${shoppingList.length}`, icon: "🛒" }
          ].map(stat => (
            <div key={stat.label} className="bg-white rounded-2xl p-5 border border-green-100 shadow-sm">
              <div className="flex justify-between items-center">
                <p className="text-sm text-gray-500">{stat.label}</p>
                <span className="text-2xl">{stat.icon}</span>
              </div>
              <p className="text-3xl font-bold mt-3 text-green-900">{stat.value}</p>
            </div>
          ))}
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-3 gap-7 mb-9">
          <div className="lg:col-span-2 bg-white rounded-2xl border border-green-100 p-6 shadow-sm">
            <div className="flex justify-between items-center mb-5">
              <div>
                <p className="text-sm text-green-700 font-semibold">PANTRY MANAGEMENT</p>
                <h2 className="text-2xl font-bold mt-1">My food items</h2>
              </div>
              <span className="text-2xl">🥕</span>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-7 bg-green-50 p-4 rounded-xl">
              <input
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                placeholder="Food item name"
                required
                className="field"
              />
              <select
                value={form.category}
                onChange={e => setForm({ ...form, category: e.target.value })}
                className="field"
              >
                {categories.map(category => <option key={category}>{category}</option>)}
              </select>
              <input
                type="number"
                min="1"
                value={form.quantity}
                onChange={e => setForm({ ...form, quantity: e.target.value })}
                placeholder="Quantity"
                required
                className="field"
              />
              <input
                type="date"
                min={getToday()}
                value={form.expiry}
                onChange={e => setForm({ ...form, expiry: e.target.value })}
                required
                className="field"
              />
              <button className="sm:col-span-2 bg-green-800 hover:bg-green-900 text-white font-semibold rounded-xl p-3 transition">
                {editingId ? "Save Changes" : "+ Add Food Item"}
              </button>
              {editingId && (
                <button type="button" onClick={() => {
                  setEditingId(null);
                  setForm({ name: "", category: "Vegetables", quantity: 1, expiry: "" });
                }} className="sm:col-span-2 text-gray-500 text-sm">
                  Cancel editing
                </button>
              )}
            </form>

            <div id="pantry" className="flex flex-col sm:flex-row gap-3 mb-5">
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search food items..."
                className="field flex-1"
              />
              <select value={filter} onChange={e => setFilter(e.target.value)} className="field sm:w-44">
                <option>All</option>
                {categories.map(category => <option key={category}>{category}</option>)}
              </select>
            </div>

            <div className="space-y-3">
              {filteredItems.length === 0 && (
                <p className="text-center text-gray-500 py-8">No food items found.</p>
              )}

              {filteredItems.map(item => {
                const days = daysUntil(item.expiry);
                return (
                  <div key={item.id} className="border border-gray-100 rounded-xl p-4 flex flex-wrap justify-between items-center gap-3 hover:border-green-200 transition">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl bg-green-50 flex items-center justify-center text-xl">
                        {item.category === "Fruits" ? "🍎" :
                         item.category === "Dairy" ? "🥛" :
                         item.category === "Bakery" ? "🍞" :
                         item.category === "Vegetables" ? "🥦" : "🥫"}
                      </div>
                      <div>
                        <h3 className="font-semibold">{item.name}</h3>
                        <p className="text-xs text-gray-500">{item.category} · Qty: {item.quantity}</p>
                        <p className="text-xs text-gray-500 mt-1">Expires: {dateLabel(item.expiry)}</p>
                        {days < 0 ? (
                          <p className="text-xs text-red-600 font-semibold mt-1">Expired</p>
                        ) : days <= 3 ? (
                          <p className="text-xs text-orange-600 font-semibold mt-1">
                            {days === 0 ? "Expires today" : `Expires in ${days} day(s)`}
                          </p>
                        ) : null}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => startEdit(item)} className="px-3 py-2 rounded-lg text-sm bg-green-50 text-green-800 hover:bg-green-100">
                        Edit
                      </button>
                      <button onClick={() => deleteItem(item.id)} className="px-3 py-2 rounded-lg text-sm bg-red-50 text-red-600 hover:bg-red-100">
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-7">
            <div className="bg-white rounded-2xl border border-green-100 p-6 shadow-sm">
              <p className="text-sm text-orange-600 font-semibold">DON'T FORGET</p>
              <h2 className="text-xl font-bold mt-1 mb-4">Expiry reminders</h2>
              {expiringItems.length === 0 && expiredItems.length === 0 ? (
                <p className="text-sm text-gray-500">All clear! No items need attention.</p>
              ) : (
                <div className="space-y-3">
                  {[...expiredItems, ...expiringItems].map(item => (
                    <div key={item.id} className="bg-orange-50 p-3 rounded-xl">
                      <p className="font-semibold text-sm">{item.name}</p>
                      <p className="text-xs text-gray-600">
                        {daysUntil(item.expiry) < 0 ? "Already expired" : `Expires ${dateLabel(item.expiry)}`}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl border border-green-100 p-6 shadow-sm">
              <p className="text-sm text-green-700 font-semibold">GROCERY PLANNER</p>
              <h2 className="text-xl font-bold mt-1 mb-4">Shopping list</h2>
              <form onSubmit={e => {
                e.preventDefault();
                addShoppingItem(shoppingInput);
                setShoppingInput("");
              }} className="flex gap-2 mb-4">
                <input value={shoppingInput} onChange={e => setShoppingInput(e.target.value)}
                  placeholder="Add grocery..." className="field min-w-0 flex-1" />
                <button className="bg-green-800 text-white px-4 rounded-xl">+</button>
              </form>
              <div className="space-y-3">
                {shoppingList.length === 0 && (
                  <p className="text-sm text-gray-500">Your shopping list is empty.</p>
                )}
                {shoppingList.map(item => (
                  <div key={item.id} className="flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={item.completed}
                      onChange={() => toggleShoppingItem(item.id)} className="accent-green-700 w-4 h-4" />
                    <span className={`flex-1 ${item.completed ? "line-through text-gray-400" : ""}`}>
                      {item.name}
                    </span>
                    <button onClick={() => deleteShoppingItem(item.id)} className="text-red-500">×</button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="bg-[#eaf3e9] rounded-2xl p-6 md:p-8 border border-green-100">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl">✨</span>
            <div>
              <p className="text-sm text-green-700 font-semibold">POWERED BY GEMINI AI</p>
              <h2 className="text-2xl font-bold text-green-950">What's cooking?</h2>
            </div>
          </div>
          <p className="text-gray-600 text-sm mb-5">
            Discover recipe ideas using ingredients you already have.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              value={ingredients}
              onChange={e => setIngredients(e.target.value)}
              placeholder="Optional: e.g. rice, tomato, onion"
              className="field flex-1 bg-white"
            />
            <button onClick={getRecipes} disabled={recipeLoading}
              className="bg-green-800 hover:bg-green-900 disabled:opacity-60 text-white font-semibold px-6 py-3 rounded-xl">
              {recipeLoading ? "Generating..." : "✨ Suggest Recipes"}
            </button>
          </div>
          {recipeError && <p className="text-red-600 text-sm mt-4">{recipeError}</p>}
          {recipe && (
            <div className="bg-white rounded-xl p-5 mt-5 whitespace-pre-wrap text-sm leading-7">
              <h3 className="font-bold text-lg mb-2 text-green-900">Your AI recipe ideas</h3>
              {recipe}
            </div>
          )}
        </section>

        <footer className="text-center text-sm text-gray-500 py-9">
          🥑 PantryPal · Eat fresh, waste less.
        </footer>
      </div>
    </main>
  );
}
