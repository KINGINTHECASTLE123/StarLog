<script>
  import { Link, navigate } from "svelte-routing";
  import toast from "svelte-5-french-toast";
  import { BASE_URL } from "../../stores/generalStore.js";

  let email = $state("");
  let password = $state("");

  async function signup(event) {
    event.preventDefault();

    try {
      const response = await fetch($BASE_URL + "/api/signup", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success("Account created");
        navigate("/login");
      } else {
        toast.error(data.message);
      }
    } catch {
      toast.error("Could not create account");
    }
  }
</script>

<form class="auth-form" onsubmit={signup}>
  <h1>Create account</h1>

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

  <button type="submit">Create account</button>

  <p>
    By creating an account you accept our <Link to="/privacy">
      privacy policy
    </Link>.
  </p>

  <p>
    Already have an account?
    <Link to="/login">Login</Link>
  </p>
</form>
