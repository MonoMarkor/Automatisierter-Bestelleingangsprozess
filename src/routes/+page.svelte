<script lang="ts">
  let { data } = $props();
</script>

<h1>Dashboard</h1>
<p>Angemeldet als {data.email}</p>

<form method="POST" action="?/logout">
  <button type="submit">Abmelden</button>
</form>