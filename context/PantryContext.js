
"use client";

import { createContext, useContext, useEffect, useState } from "react";

const PantryContext = createContext();

const sampleItems = [
  { id: 1, name: "Milk", category: "Dairy", quantity: 2, expiry: "2026-12-10" },
  { id: 2, name: "Apples", category: "Fruits", quantity: 6, expiry: "2026-12-14" },
  { id: 3, name: "Bread", category: "Bakery", quantity: 1, expiry: "2026-12-09" },
  { id: 4, name: "Tomatoes", category: "Vegetables", quantity: 5, expiry: "2026-12-12" },
];

export function PantryProvider({ children }) {
  const [items, setItems] = useState(sampleItems);
  const [shoppingList, setShoppingList] = useState([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const savedItems = localStorage.getItem("pantrypal-items");
      const savedShopping = localStorage.getItem("pantrypal-shopping");

      if (savedItems) setItems(JSON.parse(savedItems));
      if (savedShopping) setShoppingList(JSON.parse(savedShopping));
    } catch (error) {
      console.error("Could not load saved data:", error);
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      localStorage.setItem("pantrypal-items", JSON.stringify(items));
      localStorage.setItem("pantrypal-shopping", JSON.stringify(shoppingList));
    }
  }, [items, shoppingList, loaded]);

  function addItem(item) {
    setItems(previous => [...previous, { ...item, id: Date.now() }]);
  }

  function updateItem(id, updatedItem) {
    setItems(previous =>
      previous.map(item =>
        item.id === id ? { ...item, ...updatedItem } : item
      )
    );
  }

  function deleteItem(id) {
    setItems(previous => previous.filter(item => item.id !== id));
  }

  function addShoppingItem(name) {
    if (!name.trim()) return;
    setShoppingList(previous => [
      ...previous,
      { id: Date.now(), name: name.trim(), completed: false },
    ]);
  }

  function toggleShoppingItem(id) {
    setShoppingList(previous =>
      previous.map(item =>
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    );
  }

  function deleteShoppingItem(id) {
    setShoppingList(previous => previous.filter(item => item.id !== id));
  }

  return (
    <PantryContext.Provider value={{
      items, shoppingList, addItem, updateItem, deleteItem,
      addShoppingItem, toggleShoppingItem, deleteShoppingItem
    }}>
      {children}
    </PantryContext.Provider>
  );
}

export function usePantry() {
  return useContext(PantryContext);
}
