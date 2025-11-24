document.addEventListener('DOMContentLoaded', () => {
  const adminInfo = document.getElementById('admin-info');
  const userList = document.getElementById('user-list');
  const apiData = document.getElementById('api-data');
  const userForm = document.getElementById('user-form');
  const refreshBtn = document.getElementById('refresh-api');

  const session = JSON.parse(localStorage.getItem('gp_session') || 'null');
  if (!session || session.role !== 'admin') {
    alert('Acesso negado. Você precisa ser um administrador.');
    window.location.href = 'index.html';
    return;
  }

  function getUsers() {
    try { return JSON.parse(localStorage.getItem('gp_users') || '[]'); } catch (_) { return []; }
  }
  function setUsers(list) {
    localStorage.setItem('gp_users', JSON.stringify(list));
  }
  if (!localStorage.getItem('gp_users')) {
    setUsers([{ email: 'admin@guardpets.org', password: 'admin123', name: 'ADMIN', role: 'admin' }]);
  }

  function renderAdminInfo() {
    adminInfo.innerHTML = `
      <p><strong>Nome:</strong> ${session.name}</p>
      <p><strong>E-mail:</strong> ${session.email}</p>
      <p><strong>Função:</strong> ${session.role}</p>
    `;
  }

  function renderUserList() {
    const users = getUsers();
    const html = `
      <ul>
        ${users.map(u => `
          <li>
            <span>${u.name} (${u.email}) - ${u.role}</span>
            <button class="btn danger" data-email="${u.email}">Remover</button>
          </li>
        `).join('')}
      </ul>
    `;
    userList.innerHTML = html;
  }

  async function loadApi() {
    apiData.textContent = 'Carregando...';
    try {
      const [dogRes, catImgRes, factsRes] = await Promise.all([
        fetch('https://dog.ceo/api/breeds/image/random/6'),
        fetch('https://api.thecatapi.com/v1/images/search?limit=6'),
        fetch('https://catfact.ninja/facts?limit=3')
      ]);
      const dogJson = await dogRes.json();
      const catImgJson = await catImgRes.json();
      const factsJson = await factsRes.json();
      const dogImgs = Array.isArray(dogJson.message) ? dogJson.message : [dogJson.message];
      const catImgs = Array.isArray(catImgJson) ? catImgJson.map(x => x.url) : [];
      const facts = Array.isArray(factsJson.data) ? factsJson.data.map(x => x.fact) : [];

      const dogGrid = dogImgs.map(src => `<img src="${src}" alt="Dog" style="width:100%; border-radius:12px; object-fit:cover">`).join('');
      const catGrid = catImgs.map(src => `<img src="${src}" alt="Cat" style="width:100%; border-radius:12px; object-fit:cover">`).join('');
      const factsList = facts.map(f => `<li>${f}</li>`).join('');

      apiData.innerHTML = `
        <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(220px,1fr)); gap:16px; align-items:start;">
          <div>
            <h3 style="margin-top:0">Cães (amostras)</h3>
            <div style="display:grid; grid-template-columns: repeat(2, 1fr); gap:10px;">${dogGrid}</div>
          </div>
          <div>
            <h3 style="margin-top:0">Gatos (amostras)</h3>
            <div style="display:grid; grid-template-columns: repeat(2, 1fr); gap:10px;">${catGrid}</div>
          </div>
          <div>
            <h3 style="margin-top:0">Curiosidades</h3>
            <ul>${factsList}</ul>
          </div>
        </div>
      `;
    } catch (_) {
      apiData.textContent = 'Erro ao carregar dados da API.';
    }
  }

  userForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('user-name').value.trim();
    const email = document.getElementById('user-email').value.trim().toLowerCase();
    const password = document.getElementById('user-pass').value;
    const role = document.getElementById('user-role').value;
    if (!name || !email || !password) {
      alert('Preencha todos os campos');
      return;
    }
    const users = getUsers();
    if (users.some(x => x.email.toLowerCase() === email)) {
      alert('E-mail já cadastrado');
      return;
    }
    users.push({ name, email, password, role });
    setUsers(users);
    userForm.reset();
    renderUserList();
  });

  userList.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-email]');
    if (!btn) return;
    const email = btn.getAttribute('data-email');
    const users = getUsers().filter(u => u.email !== email);
    setUsers(users);
    renderUserList();
  });

  renderAdminInfo();
  renderUserList();
  loadApi();
  if (refreshBtn) refreshBtn.addEventListener('click', loadApi);
});