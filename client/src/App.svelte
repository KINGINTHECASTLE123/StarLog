<script>
  import { Router, Route, navigate, Link } from "svelte-routing";
  import { user } from "./stores/user.js";
  import toast, { Toaster } from "svelte-5-french-toast";
  import Login from "./pages/Login/Login.svelte";
  import Signup from "./pages/Signup/Signup.svelte";
  import Home from "./pages/Home/Home.svelte";
  import PrivateRoute from "./components/PrivateRoute/PrivateRoute.svelte";
  import Privacy from "./pages/Privacy/Privacy.svelte";

  async function logout() {
    try {
      const response = await fetch("/api/logout", {
        method: "POST",
      });

      const data = await response.json();

      if (response.ok) {
        user.set(null);
        toast.success("You are logged out");
        navigate("/login");
      } else {
        toast.error(data.message);
      }
    } catch {
      toast.error("Could not log out");
    }
  }
</script>

<Router>
  <Toaster />

  {#if $user}
    <nav class="container">
      <ul>
        <li><strong>StarLog ✨</strong></li>
      </ul>

      <ul>
        <li>{$user.email}</li>
        <li>
          <button type="button" class="logout-button" onclick={logout}>
            Log out
          </button>
        </li>
      </ul>
    </nav>
  {/if}

  <main class="container">
    <Route path="/login">
      <Login />
    </Route>

    <Route path="/signup">
      <Signup />
    </Route>

    <Route path="/privacy">
      <Privacy />
    </Route>

    <Route path="/">
      <PrivateRoute>
        <Home />
      </PrivateRoute>
    </Route>

    <Route>
      <h1>Page not found</h1>
      <p>The page you are looking for does not exist.</p>
      <Link to="/">Go to the home page</Link>
    </Route>
  </main>
</Router>
