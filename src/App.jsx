import { useEffect, useState } from "react";
import Card from 'react-bootstrap/Card';
import 'bootstrap/dist/css/bootstrap.min.css';
import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';
import './App.css';

import Container from 'react-bootstrap/Container';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';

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
  if (!Array.isArray(recipes)) {
    return <p>No recipes available or error fetching recipes.</p>;
  }
  return (
    <section>
      <h2>Recipes</h2>
      <Container>
        <Row>
          {recipes.map(recipe => (
            <Col key={recipe.id} md={4} className="mb-4">
              <Card>
                <Card.Body>
                  <Card.Title>{recipe.recipe_name}</Card.Title>
                  <Card.Subtitle className="mb-2 text-muted">
                    Author: {recipe.user_name} | Category: {recipe.category_name}
                  </Card.Subtitle>
                  <Card.Text>
                    <strong>Ingredients:</strong> {recipe.ingredients}
                    <br />
                    <strong>Instructions:</strong> {recipe.instructions}
                  </Card.Text>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      </Container>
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
      <Form onSubmit={handleSubmit}>
        <Form.Group className="mb-3" controlId="recipeName">
          <Form.Label>Recipe Name</Form.Label>
          <Form.Control
            type="text"
            placeholder="Enter recipe name"
            value={name}
            onChange={e => setName(e.target.value)}
          />
        </Form.Group>

        <Form.Group className="mb-3" controlId="ingredients">
          <Form.Label>Ingredients</Form.Label>
          <Form.Control
            as="textarea"
            rows={3}
            placeholder="Enter ingredients"
            value={ingredients}
            onChange={e => setIngredients(e.target.value)}
          />
        </Form.Group>

        <Form.Group className="mb-3" controlId="instructions">
          <Form.Label>Instructions</Form.Label>
          <Form.Control
            as="textarea"
            rows={3}
            placeholder="Enter instructions"
            value={instructions}
            onChange={e => setInstructions(e.target.value)}
          />
        </Form.Group>

        <Form.Group className="mb-3" controlId="categorySelect">
          <Form.Label>Category</Form.Label>
          <Form.Select
            value={selectedCategoryId}
            onChange={e => setSelectedCategoryId(Number(e.target.value))}
          >
            <option value="">Select category</option>
            {categories.map(c => (
              <option key={c.id} value={c.id}>{c.categories}</option>
            ))}
          </Form.Select>
        </Form.Group>

        <Button variant="primary" type="submit">
          Add Recipe
        </Button>
      </Form>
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
      <Form onSubmit={handleSubmit}>
        <Form.Group className="mb-3" controlId="addUserName">
          <Form.Label>Name</Form.Label>
          <Form.Control
            type="text"
            placeholder="Enter name"
            value={name}
            onChange={e => setName(e.target.value)}
            required
          />
        </Form.Group>

        <Form.Group className="mb-3" controlId="addUserPassword">
          <Form.Label>Password</Form.Label>
          <Form.Control
            type="password"
            placeholder="Enter password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />
        </Form.Group>

        <Form.Group className="mb-3" controlId="addUserEmail">
          <Form.Label>Email</Form.Label>
          <Form.Control
            type="email"
            placeholder="Enter email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />
        </Form.Group>

        <Button variant="primary" type="submit">
          Add User
        </Button>
      </Form>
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
    <section>
      <h2>Login</h2>
      <Form onSubmit={handleSubmit}>
        <Form.Group className="mb-3" controlId="loginEmail">
          <Form.Label>Email</Form.Label>
          <Form.Control
            type="email"
            placeholder="Enter email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />
        </Form.Group>

        <Form.Group className="mb-3" controlId="loginPassword">
          <Form.Label>Password</Form.Label>
          <Form.Control
            type="password"
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />
        </Form.Group>

        <Button variant="primary" type="submit">
          Log In
        </Button>
      </Form>
    </section>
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
      <div className="overlay">
        <h1>Foodini</h1>
        <p className="subtitle">Your Favourite Dish Recipe</p>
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
      </div>

    </main>
  );
}

export default App;
