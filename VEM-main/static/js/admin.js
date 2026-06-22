/**
 * VEM — Validador de Figurinhas
 * Lógica do Painel Admin (Catálogo)
 */

(function () {
    'use strict';

    var adminToken = '';
    
    // Mapeamento de Países para Bandeiras no Admin
    var countries = {
        'BRA': { name: 'Brasil', flag: '🇧🇷' },
        'ARG': { name: 'Argentina', flag: '🇦🇷' },
        'POR': { name: 'Portugal', flag: '🇵🇹' },
        'FRA': { name: 'França', flag: '🇫🇷' },
        'CRO': { name: 'Croácia', flag: '🇭🇷' },
        'SEN': { name: 'Senegal', flag: '🇸🇳' },
        'GER': { name: 'Alemanha', flag: '🇩🇪' },
        'ESP': { name: 'Espanha', flag: '🇪🇸' },
        'ENG': { name: 'Inglaterra', flag: '🏴%9F%8F%B4%F3%A0%84%A7%F3%A0%84%A2%F3%A0%84%A5%F3%A0%84%AE%F3%A0%84%A7%F3%A0%84%BF' },
        'ITA': { name: 'Itália', flag: '🇮🇹' },
        'URU': { name: 'Uruguai', flag: '🇺🇾' }
    };

    // Login Elements
    var loginModal = document.getElementById('login-modal');
    var loginForm = document.getElementById('login-form');
    var adminPanel = document.getElementById('admin-panel');
    var tokenInput = document.getElementById('admin-token');
    var loginError = document.getElementById('login-error');
    var logoutBtn = document.getElementById('logout-btn');

    // Dashboard Elements
    var statTotal = document.getElementById('stat-total');
    var tableBody = document.getElementById('table-body');
    
    // Cadastro Elements
    var cadastroForm = document.getElementById('cadastro-form');
    var formError = document.getElementById('form-error');

    function init() {
        var savedToken = sessionStorage.getItem('vem_admin_token');
        if (savedToken) {
            adminToken = savedToken;
            validarToken();
        }

        loginForm.addEventListener('submit', handleLogin);
        logoutBtn.addEventListener('click', handleLogout);
        cadastroForm.addEventListener('submit', handleCadastro);
    }

    function handleLogin(e) {
        e.preventDefault();
        adminToken = tokenInput.value.trim();
        validarToken();
    }

    function validarToken() {
        fetch('/api/stats', { headers: { 'X-Admin-Token': adminToken } })
            .then(function(res) {
                if(res.ok) {
                    sessionStorage.setItem('vem_admin_token', adminToken);
                    showAdminPanel();
                } else throw new Error();
            })
            .catch(function() {
                loginError.textContent = 'Token inválido.';
                loginError.classList.add('visible');
                sessionStorage.removeItem('vem_admin_token');
            });
    }

    function showAdminPanel() {
        loginModal.style.display = 'none';
        adminPanel.style.display = '';
        loadData();
    }

    function handleLogout() {
        sessionStorage.removeItem('vem_admin_token');
        window.location.reload();
    }

    function loadData() {
        // Stats
        fetch('/api/stats', { headers: { 'X-Admin-Token': adminToken } })
            .then(function(res) { return res.json(); })
            .then(function(data) { statTotal.textContent = data.total_figurinhas || 0; });

        // Tabela
        fetch('/api/admin/figurinhas', { headers: { 'X-Admin-Token': adminToken } })
            .then(function(res) { return res.json(); })
            .then(renderTable);
    }

    function renderTable(rows) {
        if (!rows || rows.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="5" style="text-align:center;">Nenhuma figurinha cadastrada.</td></tr>';
            return;
        }

        var html = '';
        for (var i=0; i<rows.length; i++) {
            var imgCol = '';
            if (rows[i].imagem_url) {
                imgCol = '<img src="' + escapeHtml(rows[i].imagem_url) + '" style="width: 40px; height: 53px; object-fit: cover; border-radius: 4px; border: 1px solid var(--glass-border); display: block; margin: 0 auto;">';
            } else {
                imgCol = '<div style="width: 40px; height: 53px; background: rgba(255,255,255,0.05); display: flex; align-items: center; justify-content: center; border-radius: 4px; border: 1px dashed var(--glass-border); font-size: 0.6rem; color: var(--text-placeholder); margin: 0 auto; text-align: center;">Sem foto</div>';
            }

            // Mapeia o código de país para bandeira
            var parts = rows[i].codigo.split('-');
            var prefix = parts[0] ? parts[0].toUpperCase() : '';
            var countryInfo = countries[prefix] || { flag: '🏳️' };

            var playerLink = '<a href="#" class="sticker-link" title="Mostrar figurinha de ' + escapeHtml(rows[i].jogador) + '" onclick="openStickerModal(\'' + escapeHtml(rows[i].jogador) + '\', \'' + escapeHtml(rows[i].imagem_url) + '\', \'' + countryInfo.flag + '\'); return false;" style="color: var(--accent); text-decoration: none;">' + escapeHtml(rows[i].jogador) + '</a>';

            html += '<tr>' +
                '<td style="text-align: center; vertical-align: middle; padding: 4px;">' + imgCol + '</td>' +
                '<td><strong>' + countryInfo.flag + ' ' + escapeHtml(rows[i].codigo) + '</strong></td>' +
                '<td>' + playerLink + '</td>' +
                '<td>' + escapeHtml(rows[i].tipo) + '</td>' +
                '<td>' + escapeHtml(rows[i].peso_oficial) + '</td>' +
                '</tr>';
        }
        tableBody.innerHTML = html;
    }

    function handleCadastro(e) {
        e.preventDefault();
        formError.classList.remove('visible');

        var formData = new FormData();
        formData.append('codigo', document.getElementById('cad-codigo').value);
        formData.append('jogador', document.getElementById('cad-jogador').value);
        formData.append('tipo', document.getElementById('cad-tipo').value);
        formData.append('peso_oficial', document.getElementById('cad-peso').value);
        formData.append('marcas_seguranca', document.getElementById('cad-marcas').value);
        
        var imagemFile = document.getElementById('cad-imagem').files[0];
        if (imagemFile) {
            formData.append('imagem', imagemFile);
        }

        var btn = document.getElementById('cad-submit-btn');
        btn.disabled = true;

        fetch('/api/admin/figurinhas', {
            method: 'POST',
            headers: { 'X-Admin-Token': adminToken },
            body: formData
        })
        .then(function(res) {
            if(res.ok) {
                cadastroForm.reset();
                loadData();
                alert('Figurinha cadastrada com sucesso!');
            } else {
                return res.json().then(function(data) { throw new Error(data.erro); });
            }
        })
        .catch(function(err) {
            formError.textContent = err.message || 'Erro ao cadastrar.';
            formError.classList.add('visible');
        })
        .finally(function() {
            btn.disabled = false;
        });
    }

    function escapeHtml(str) {
        if (!str) return '';
        var div = document.createElement('div');
        div.appendChild(document.createTextNode(str));
        return div.innerHTML;
    }

    document.addEventListener('DOMContentLoaded', init);
})();
