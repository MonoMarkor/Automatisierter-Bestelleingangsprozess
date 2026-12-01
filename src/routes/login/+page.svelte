<script lang="ts">
  let { form } = $props();
</script>

<h1>Anmelden</h1>

<form method="POST">
  <label>
    E-Mail
    <input name="email" type="email" value={form?.email ?? ''} required />
  </label>
  <label>
    Passwort
    <input name="password" type="password" required />
  </label>
  <button type="submit">Anmelden</button>
  {#if form?.message}
    <p style="color: red">{form.message}</p>
  {/if}
</form>