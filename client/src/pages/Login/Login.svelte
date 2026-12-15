<script>
  import { Link, navigate } from "svelte-routing";
  import toast from "svelte-5-french-toast";
  import { BASE_URL } from "../../stores/generalStore.js";
  import { user } from "../../stores/user.js";

  let email = $state("");
  let password = $state("");

  async function login(event) {
    event.preventDefault();

    try {
      const response = await fetch($BASE_URL + "/api/login", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        user.set(data.data);
        toast.success("You are logged in");
        navigate("/");
      } else {
        toast.error(data.message);
      }
    } catch {
      toast.error("Could not log in");
    }
  }
</script>

<form class="auth-form" onsubmit={login}>
  <h1>Login</h1>

  <label for="email">Email</label>
  <input
    id="email"
    type="email"
    placeholder="Enter email"
    bind:value={email}
    required
  />

  <label for="password">Password</label>
  <input
    id="password"
    type="password"
    placeholder="Enter password"
    bind:value={password}
    required
  />

  <button type="submit">Login</button>

  <p>
    Don't have an account?
    <Link to="/signup">Create account</Link>
  </p>
</form>
