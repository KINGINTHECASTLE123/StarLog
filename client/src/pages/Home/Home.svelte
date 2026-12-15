<script>
  import { onMount } from "svelte";
  import { user } from "../../stores/user.js";
  import { navigate } from "svelte-routing";
  import { io } from "socket.io-client";
  import toast from "svelte-5-french-toast";

  let observations = $state([]);
  let isLoading = $state(true);
  let object = $state("");
  let notes = $state("");
  let editingId = $state(null);
  let editingObject = $state("");
  let editingNotes = $state("");

  let socket;

  onMount(() => {
    socket = io();

    socket.on("server-sent-observation", (data) => {
      toast(`${data.object} was just observed`, {
        icon: "⭐️",
      });
    });

    fetchObservations().then(() => {
      isLoading = false;
    });

    return () => {
      socket.disconnect();
    };
  });

  async function fetchObservations() {
    try {
      const response = await fetch("/api/observations");
      const data = await response.json();

      if (response.ok) {
        observations = data.data;
      } else {
        toast.error(data.message);
      }
    } catch {
      toast.error("Could not fetch observations");
    }
  }

  async function createObservation() {
    try {
      const response = await fetch("/api/observations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          object: object,
          notes: notes,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success("Observation created");
        await fetchObservations();

        socket.emit("client-sent-observation", {
          object: object,
        });

        object = "";
        notes = "";
      } else {
        toast.error(data.message);
      }
    } catch {
      toast.error("Could not create observation");
    }
  }

  async function deleteObservation(id) {
    const confirmed = confirm(
      "Are you sure you want to delete this observation?",
    );

    if (!confirmed) {
      return;
    }

    try {
      const response = await fetch(`/api/observations/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (response.ok) {
        toast.success("Observation deleted");
        await fetchObservations();
      } else {
        toast.error(data.message);
      }
    } catch {
      toast.error("Could not delete observation");
    }
  }

  async function updateObservation() {
    try {
      const response = await fetch(`/api/observations/${editingId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          object: editingObject,
          notes: editingNotes,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success("Observation updated");
        await fetchObservations();
        closeEditForm();
      } else {
        toast.error(data.message);
      }
    } catch {
      toast.error("Could not update observation");
    }
  }

  async function deleteAccount() {
    const confirmed = confirm("Are you sure you want to delete this account?");

    if (!confirmed) {
      return;
    }

    try {
      const response = await fetch("/api/users/me", {
        method: "DELETE",
      });

      const data = await response.json();

      if (response.ok) {
        user.set(null);
        toast.success("Account deleted");
        navigate("/login");
      } else {
        toast.error(data.message);
      }
    } catch {
      toast.error("Could not delete account");
    }
  }

  function editObservation(observation) {
    editingId = observation.id;
    editingObject = observation.object;
    editingNotes = observation.notes;
  }

  function closeEditForm() {
    editingId = null;
    editingObject = "";
    editingNotes = "";
  }
</script>

<div class="dashboard">
  <header class="dashboard-header">
    <p class="eyebrow">ASTRONOMY JOURNAL</p>
    <p>Explore the universe, one observation at a time</p>
  </header>

  <section>
    <article class="stat-card">
      <p>Total observations</p>
      <h2>{observations.length}</h2>
    </article>
  </section>

  <section class="dashboard-content">
    <header class="section-header">
      <p class="eyebrow">YOUR COLLECTION</p>
      <h1>My observations</h1>
    </header>

    <div class="dashboard-layout">
      <section class="observation-grid">
        {#if isLoading}
          <p>Loading observations...</p>
        {:else if observations.length === 0}
          <p>You have not created any observations yet.</p>
        {:else}
          {#each observations as observation (observation.id)}
            <article class="observation-card">
              <h3>{observation.object}</h3>
              <p>{observation.notes}</p>

              <div class="card-actions">
                <button
                  type="button"
                  onclick={() => deleteObservation(observation.id)}
                  class="outline secondary"
                >
                  Delete
                </button>
                <button
                  type="button"
                  onclick={() => editObservation(observation)}
                >
                  Edit
                </button>
              </div>
            </article>
          {/each}
        {/if}
      </section>

      <article>
        {#if editingId !== null}
          <h3>Edit observation</h3>
          <form
            onsubmit={(event) => {
              event.preventDefault();
              updateObservation();
            }}
          >
            <label for="edit-object">Object</label>
            <input
              id="edit-object"
              type="text"
              bind:value={editingObject}
              required
            />

            <label for="edit-notes">Notes</label>
            <textarea id="edit-notes" bind:value={editingNotes}></textarea>

            <button type="submit">Save changes</button>
            <button class="secondary" type="button" onclick={closeEditForm}>
              Cancel
            </button>
          </form>
        {:else}
          <h3>New observation</h3>
          <form
            onsubmit={(event) => {
              event.preventDefault();
              createObservation();
            }}
          >
            <label for="object">Object</label>
            <input
              id="object"
              type="text"
              placeholder="e.g. Jupiter"
              bind:value={object}
              required
            />

            <label for="notes">Notes</label>
            <textarea
              id="notes"
              placeholder="Write your observation..."
              bind:value={notes}></textarea>

            <button type="submit">Create observation</button>
          </form>
        {/if}
      </article>
    </div>

    <footer class="dashboard-footer">
      <button type="button" class="outline secondary" onclick={deleteAccount}>
        Delete account
      </button>
    </footer>
  </section>
</div>
