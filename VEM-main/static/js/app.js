/**
 * VEM — Validador de Figurinhas
 * Lógica do Frontend (Consulta)
 */

(function () {
    'use strict';

    var searchInput = document.getElementById('search-input');
    var searchBtn = document.getElementById('search-btn');
    var resultsContainer = document.getElementById('results-container');

    // Mapeamento de Países
    var countries = {
        'BRA': { name: 'Brasil', flag: '🇧🇷' },
        'ARG': { name: 'Argentina', flag: '🇦🇷' },
        'POR': { name: 'Portugal', flag: '🇵🇹' },
        'FRA': { name: 'França', flag: '🇫🇷' },
        'CRO': { name: 'Croácia', flag: '🇭🇷' },
        'SEN': { name: 'Senegal', flag: '🇸🇳' },
        'GER': { name: 'Alemanha', flag: '🇩🇪' },
        'ESP': { name: 'Espanha', flag: '🇪🇸' },
        'ENG': { name: 'Inglaterra', flag: '🏴' },
        'ITA': { name: 'Itália', flag: '🇮🇹' },
        'URU': { name: 'Uruguai', flag: '🇺🇾' }
    };

    function init() {
        // Verificação de segurança para os elementos do DOM
        if (!searchInput || !searchBtn || !resultsContainer) {
            console.error('Elementos do DOM não encontrados.');
            return;
        }

        searchBtn.addEventListener('click', performSearch);
        searchInput.addEventListener('keypress', function (e) {
            if (e.key === 'Enter') performSearch();
        });

        // ✨ NOVO: Delegação de Eventos para os links das figurinhas
        // Isso substitui o onclick inline e resolve o problema das aspas
        resultsContainer.addEventListener('click', function (e) {
            var link = e.target.closest('.sticker-link');
            if (link) {
                e.preventDefault();
                openStickerModal(
                    link.getAttribute('data-jogador'),
                    link.getAttribute('data-imagem'),
                    link.getAttribute('data-flag')
                );
            }
        });

        searchInput.focus();
    }

    function performSearch() {
        var query = searchInput.value.trim();
        if (!query) {
            resultsContainer.innerHTML = '<div class="empty-search">Digite algo para buscar.</div>';
            return;
        }

        setLoading(true);

        fetch('/api/figurinhas/buscar?q=' + encodeURIComponent(query))
            .then(function (res) {
                // Boa prática: verificar se a resposta foi bem-sucedida antes de parsear o JSON
                if (!res.ok) throw new Error('Erro na rede');
                return res.json();
            })
            .then(renderResults)
            .catch(function (err) {
                console.error(err);
                resultsContainer.innerHTML = '<div class="error-banner visible">Erro ao conectar ao servidor.</div>';
            })
            .finally(function () {
                setLoading(false);
            });
    }

    function renderResults(data) {
        if (!data || data.length === 0) {
            resultsContainer.innerHTML =
                '<div class="error-banner visible" style="text-align:center;">' +
                '<strong>Figurinha não encontrada.</strong><br>' +
                'Se você a tem em mãos, pode ser uma falsificação ou edição não documentada.' +
                '</div>';
            return;
        }

        var groups = {};
        var groupOrder = [];

        for (var i = 0; i < data.length; i++) {
            var f = data[i];
            // ✨ CORREÇÃO: Força a conversão para string para evitar erro caso f.codigo seja nulo ou número
            var parts = String(f.codigo || '').split('-');
            var prefix = parts[0] ? parts[0].toUpperCase() : 'OUTROS';

            if (!groups[prefix]) {
                groups[prefix] = [];
                groupOrder.push(prefix);
            }
            groups[prefix].push(f);
        }

        var html = '';

        for (var j = 0; j < groupOrder.length; j++) {
            var countryCode = groupOrder[j];
            var countryInfo = countries[countryCode] || { name: countryCode, flag: '🏳️' };
            var list = groups[countryCode];

            html += '<div class="country-group-header">' +
                '<span style="font-size:1.5rem; margin-right: 8px;">' + countryInfo.flag + '</span>' +
                '<span>' + escapeHtml(countryInfo.name) + '</span>' +
                '</div>';

            for (var k = 0; k < list.length; k++) {
                var f = list[k];

                var imageHtml = '';
                if (f.imagem_url) {
                    imageHtml = '<div class="sticker-image-wrapper">' +
                        '<img src="' + escapeHtml(f.imagem_url) + '" alt="' + escapeHtml(f.jogador) + '" class="sticker-image">' +
                        '</div>';
                } else {
                    imageHtml = '<div class="sticker-image-wrapper sticker-placeholder">' +
                        '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="opacity:0.4; margin-bottom: 6px;">' +
                        '<rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>' +
                        '<circle cx="8.5" cy="8.5" r="1.5"></circle>' +
                        '<polyline points="21 15 16 10 5 21"></polyline>' +
                        '</svg>' +
                        '<span style="font-size: 0.65rem; opacity: 0.5; text-align: center; font-weight: normal; padding: 0 4px;">Sem Foto</span>' +
                        '</div>';
                }

                // ✨ CORREÇÃO: Uso de data-attributes em vez de onclick inline
                var playerLink = '<a href="#" class="sticker-link" title="Mostrar figurinha de ' + escapeHtml(f.jogador) + '" ' +
                    'data-jogador="' + escapeHtml(f.jogador) + '" ' +
                    'data-imagem="' + escapeHtml(f.imagem_url || '') + '" ' +
                    'data-flag="' + escapeHtml(countryInfo.flag) + '">' +
                    escapeHtml(f.jogador) + '</a>';

                html += '<div class="sticker-card">' +
                    '<div class="sticker-header">' +
                    '<span class="sticker-code">' + escapeHtml(f.codigo) + '</span>' +
                    '<span class="sticker-type">' + escapeHtml(f.tipo) + '</span>' +
                    '</div>' +
                    '<div class="sticker-body">' +
                    imageHtml +
                    '<div class="sticker-details">' +
                    '<h3 style="margin-bottom:12px; font-size:1.4rem;">' + playerLink + '</h3>' +
                    '<div class="sticker-info"><strong>⚖️ Peso Oficial:</strong> ' + escapeHtml(f.peso_oficial) + '</div>' +
                    '<div class="sticker-info" style="margin-top: 8px;"><strong>🛡️ Marcas de Autenticidade:</strong><br>' + escapeHtml(f.marcas_seguranca) + '</div>' +
                    '</div>' +
                    '</div>' +
                    '</div>';
            }
        }

        resultsContainer.innerHTML = html;
    }

    function setLoading(loading) {
        if (loading) {
            searchBtn.classList.add('btn--loading');
            searchBtn.disabled = true;
        } else {
            searchBtn.classList.remove('btn--loading');
            searchBtn.disabled = false;
        }
    }

    function escapeHtml(str) {
        if (!str) return '';
        var div = document.createElement('div');
        div.appendChild(document.createTextNode(str));
        return div.innerHTML;
    }

    function openStickerModal(playerName, imageUrl, flag) {
        var modal = document.getElementById('sticker-modal');
        var img = document.getElementById('sticker-modal-image');
        var placeholder = document.querySelector('.modal-placeholder');
        var title = document.getElementById('sticker-modal-title');
        var flagEl = document.getElementById('sticker-modal-flag');

        // Verificação de segurança para os elementos do modal
        if (!modal || !img || !placeholder || !title || !flagEl) return;

        title.textContent = playerName || '';
        flagEl.textContent = flag || '';

        if (imageUrl) {
            img.src = imageUrl;
            img.style.display = '';
            placeholder.style.display = 'none';
        } else {
            img.style.display = 'none';
            placeholder.style.display = '';
        }

        modal.classList.remove('hidden');
        modal.setAttribute('aria-hidden', 'false');
    }

    function closeStickerModal() {
        var modal = document.getElementById('sticker-modal');
        if (!modal) return;
        modal.classList.add('hidden');
        modal.setAttribute('aria-hidden', 'true');
    }

    init();

    // Expor funções globalmente (caso precise chamar de outro lugar)
    window.openStickerModal = openStickerModal;
    window.closeStickerModal = closeStickerModal;

})();