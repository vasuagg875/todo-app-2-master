// Client-side interactions for the todo app
document.addEventListener('DOMContentLoaded', () => {
  // Confirm delete
  document.querySelectorAll('form[action^="/delete-task/"]').forEach(form => {
    form.addEventListener('submit', (e) => {
      const ok = confirm('Delete this task? This cannot be undone.');
      if (!ok) e.preventDefault();
    });
  });

  // Optimistic toggle: when clicking Toggle, update UI immediately
  document.querySelectorAll('form[action^="/update-task/"]').forEach(form => {
    form.addEventListener('submit', (e) => {
      // find closest li and toggle completed class for immediate feedback
      const li = form.closest('li');
      if (li) li.classList.toggle('completed');
      // let the form submit normally
    });
  });

  // Show toast helper
  window.showToast = (msg, timeout = 2500) => {
    let t = document.createElement('div');
    t.className = 'toast show';
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.classList.remove('show'), timeout - 300);
    setTimeout(() => t.remove(), timeout);
  };
});
