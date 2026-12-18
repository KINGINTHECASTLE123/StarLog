<script>
  import { onMount } from "svelte";
  import { navigate } from "svelte-routing";
  import toast from "svelte-5-french-toast";
  import { io } from "socket.io-client";
  import { BASE_URL } from "../../stores/generalStore.js";
  import { user } from "../../stores/user.js";

  let observations = $state([]);
  let isLoading = $state(true);
  let object = $state("");
  let notes = $state("");
  let editingId = $state(null);
  let editingObject = $state("");
  let editingNotes = $state("");
  let category = $state("");
  let editingCategory = $state("");
  let confirmAccountDelete = $state(false);

  let socket;

  const categories = ["planet", "moon", "star", "galaxy", "nebula"];

  onMount(() => {
    socket = io($BASE_URL, {
      withCredentials: true,
    });

    socket.on("server-sent-observation", (data) => {
      toast(`${data.object} was just observed`, {
        icon: "⭐️",
      });
    });

    fetchObservations();

    return () => {
      socket.disconnect();
    };
  });

  async function fetchObservations() {
    try {
      const response = await fetch($BASE_URL + "/api/observations", {
        credentials: "include",
      });
      const data = await response.json();

      if (response.ok) {
        observations = data.data;
      } else {
        toast.error(data.message);
      }
    } catch {
      toast.error("Could not fetch observations");
    }

    isLoading = false;
  }

  async function createObservation(event) {
    event.preventDefault();

    try {
      const response = await fetch($BASE_URL + "/api/observations", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ object, notes, category }),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success("Observation created");
        await fetchObservations();

        socket.emit("client-sent-observation", { object });

        object = "";
        notes = "";
        category = "";
      } else {
        toast.error(data.message);
      }
    } catch {
      toast.error("Could not create observation");
    }
  }

  async function updateObservation(event) {
    event.preventDefault();

    try {
      const response = await fetch(
        $BASE_URL + `/api/observations/${editingId}`,
        {
          method: "PUT",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            object: editingObject,
            notes: editingNotes,
            category: editingCategory,
          }),
        },
      );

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

  async function deleteObservation(id) {
    try {
      const response = await fetch($BASE_URL + `/api/observations/${id}`, {
        method: "DELETE",
        credentials: "include",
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

  async function deleteAccount() {
    if (!confirmAccountDelete) {
      confirmAccountDelete = true;
      return;
    }

    try {
      const response = await fetch($BASE_URL + "/api/users/me", {
        method: "DELETE",
        credentials: "include",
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
    editingCategory = observation.category;
  }

  function closeEditForm() {
    editingId = null;
    editingObject = "";
    editingNotes = "";
    editingCategory = "";
  }
</script>

<div class="dashboard">
  <section class="dashboard-content">
    <header class="section-header">
      <div>
        <h1>My observations</h1>
      </div>

      <article class="observation-count">
        <p>Total observations</p>
        <strong>{observations.length}</strong>
      </article>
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
              <img
                src="/images/{observation.category}.jpg"
                alt={observation.category}
                class="card-image"
              />
              <h3>{observation.object}</h3>

              <small class="card-meta">
                {observation.category} ∙ {new Date(
                  observation.observed_at + "Z",
                ).toLocaleDateString("da-DK")}
              </small>

              {#if observation.notes}
                <p>{observation.notes}</p>
              {/if}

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
          <form onsubmit={updateObservation}>
            <label for="edit-object">Object</label>
            <input
              id="edit-object"
              type="text"
              bind:value={editingObject}
              required
            />

            <label for="edit-category">Type</label>
            <select id="edit-category" bind:value={editingCategory} required>
              <option value="" disabled>Choose a type</option>
              {#each categories as type}
                <option value={type}>{type}</option>
              {/each}
            </select>

            <label for="edit-notes">Notes</label>
            <textarea id="edit-notes" bind:value={editingNotes}></textarea>

            <button type="submit">Save changes</button>
            <button class="secondary" type="button" onclick={closeEditForm}>
              Cancel
            </button>
          </form>
        {:else}
          <h3>New observation</h3>
          <form onsubmit={createObservation}>
            <label for="object">Object</label>
            <input
              id="object"
              type="text"
              placeholder="e.g. Jupiter"
              bind:value={object}
              required
            />

            <label for="category">Type</label>
            <select id="category" bind:value={category} required>
              <option value="" disabled>Choose a type</option>
              {#each categories as type}
                <option value={type}>{type}</option>
              {/each}
            </select>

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
        {confirmAccountDelete ? "Click again to delete" : "Delete account"}
      </button>
    </footer>
  </section>
</div>
