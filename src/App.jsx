import { useEffect, useState } from "react";

// Replace these URLs with your own API endpoints
const API = {
  recipes: "https://mission8-backend-production.up.railway.app/recipes",
  createRecipe: "https://mission8-backend-production.up.railway.app/recipes",
  users: "https://mission8-backend-production.up.railway.app/users",
  createUser: "https://mission8-backend-production.up.railway.app/users",
  categories: "https://mission8-backend-production.up.railway.app/categories",
  loggedInUser: "https://mission8-backend-production.up.railway.app/users/login",
};

function Recipes({ recipes }) {
  return (
    <section>
      <h2>Recipes</h2>
      {recipes.map(recipe => (
        <article key={recipe.id}>
          <h3>{recipe.recipe_name}</h3>
          <p>{recipe.ingredients}</p>
          <p>{recipe.instructions}</p>
          <small>
            Author: {recipe.user_name} | Category: {recipe.category_name}
          </small>
        </article>
      ))}
    </section>
  );
}

function AddRecipe({ loggedInUser, onRecipeAdded }) {
  const [name, setName] = useState("");
  const [ingredients, setIngredients] = useState("");
  const [instructions, setInstructions] = useState("");

  const [categories, setCategories] = useState([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState("");



  useEffect(() => {
    fetch(API.categories)
      .then(res => res.json())
      .then(data => setCategories(data))
      .catch(() => setCategories([]));
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();


    if (!selectedCategoryId) {
      alert("Please select a category");
      return;
    }

    await fetch(API.createRecipe, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        recipe_name: name,
        ingredients,
        instructions,
        user_id: loggedInUser.id, // you need a way to select this
        category_id: selectedCategoryId, // and this too
      }),
    });

    setName("");
    setIngredients("");
    setInstructions("");
    alert("Recipe added!");
    if (onRecipeAdded) onRecipeAdded(); // refresh recipe list
  }

  return (
    <section>
      <h2>Add Recipe</h2>

      <form onSubmit={handleSubmit}>
        <input
          placeholder="Recipe name"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />

        <textarea
          placeholder="Ingredients"
          value={ingredients}
          onChange={(event) => setIngredients(event.target.value)}
        />

        <textarea
          placeholder="Instructions"
          value={instructions}
          onChange={(event) => setInstructions(event.target.value)}
        />
        <select onChange={e => setSelectedCategoryId(Number(e.target.value))} value={selectedCategoryId}>
          <option value="">Select category</option>
          {categories.map(c => (
            <option key={c.id} value={c.id}>{c.categories}</option>
          ))}
        </select>

        <button type="submit">Add Recipe</button>
      </form>
    </section>
  );
}

/*
function Users() {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    fetch(API.users)
      .then((response) => response.json())
      .then((data) => setUsers(data));
  }, []);

  return (
    <section>
      <h2>Users</h2>

      {users.map((user) => (
        <p key={user.id}>{user.user_name} - {user.email}</p>
      ))}
    </section>
  );
}
*/

function AddUser() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    await fetch(API.createUser, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        user_name: name,
        user_password: password, // add state and input for password
        login: false,
        email,
      }),
    });

    setName("");
    setEmail("");
    setPassword("");

    alert("User added!");

  }

  return (
    <section>
      <h2>Add User</h2>

      <form onSubmit={handleSubmit}>
        <input
          placeholder="Name"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <input
          placeholder="Email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />

        <button type="submit">Add User</button>
      </form>
    </section>
  );
}

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();

    const res = await fetch(API.loggedInUser, {
      method: "POST", // or whatever your backend uses
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (res.ok) {
      const user = await res.json();
      onLogin(user); // pass logged-in user up
    } else {
      alert("Login failed");
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <input placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
      <input placeholder="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} />
      <button type="submit">Log In</button>
    </form>
  );
}
/*
function Categories() {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    fetch(API.categories)
      .then((response) => response.json())
      .then((data) => setCategories(data));
  }, []);

  return (
    <section>
      <h2>Categories</h2>

      {categories.map((category) => (
        <p key={category.id}>{category.categories}</p>
      ))}
    </section>
  );
}
*/

function App() {
  const [loggedInUser, setLoggedInUser] = useState(null);
  const [recipes, setRecipes] = useState([]);

  async function fetchRecipes() {
    const res = await fetch(API.recipes);
    const data = await res.json();
    setRecipes(data);
  }

  useEffect(() => {
    (async () => {
      await fetchRecipes();
    })();
  }, []);

  return (
    <main>
      <h1>KitchenBase</h1>
      {!loggedInUser ? (
        <>
          <Login onLogin={setLoggedInUser} />
          <AddUser />
        </>
      ) : (
        <>
          <p>Welcome, {loggedInUser.user_name}!</p>
          <Recipes recipes={recipes} />
          <AddRecipe loggedInUser={loggedInUser} onRecipeAdded={fetchRecipes} />
        </>
      )}
    </main>
  );
}

export default App;
