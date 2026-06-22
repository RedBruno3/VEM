# -*- coding: utf-8 -*-
"""
VEM — Sistema de Validação de Figurinhas
Motor Backend (Ana) · Flask + SQLite · Offline-First
Contrato: SCHEMA.md V2
"""

import os
import sqlite3
import logging
from datetime import datetime
from flask import Flask, request, jsonify, send_from_directory

# --- Configuração de Caminhos Absolutos ---
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, 'database.db')
STATIC_DIR = os.path.join(BASE_DIR, 'static')

# --- Token Admin (MVP — hardcoded) ---
ADMIN_TOKEN = 'vem-admin-2026'

# --- Flask App ---
app = Flask(__name__, static_folder=STATIC_DIR, static_url_path='/static')

# --- Logging Detalhado ---
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s │ %(message)s',
    datefmt='%H:%M:%S'
)
logger = logging.getLogger('VEM-Figurinhas')


# ============================================================
# BANCO DE DADOS — SQLite
# ============================================================

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute('PRAGMA journal_mode=WAL')
    conn.execute('PRAGMA foreign_keys=ON')
    return conn

def init_db():
    """Recria a tabela conforme o novo SCHEMA.md"""
    conn = get_db()
    # Criamos a nova tabela figurinhas
    conn.execute('''
        CREATE TABLE IF NOT EXISTS figurinhas (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            codigo TEXT UNIQUE NOT NULL,
            jogador TEXT NOT NULL,
            tipo TEXT NOT NULL,
            peso_oficial TEXT NOT NULL,
            marcas_seguranca TEXT NOT NULL,
            imagem_url TEXT,
            timestamp TEXT NOT NULL DEFAULT (datetime('now'))
        )
    ''')
    # Adicionar a coluna imagem_url caso não exista
    try:
        conn.execute('ALTER TABLE figurinhas ADD COLUMN imagem_url TEXT')
        conn.commit()
    except sqlite3.OperationalError:
        pass

    conn.commit()
    conn.close()

    # Criar pasta de uploads se não existir
    uploads_dir = os.path.join(STATIC_DIR, 'uploads')
    if not os.path.exists(uploads_dir):
        os.makedirs(uploads_dir)

    logger.info('✅ Banco inicializado em: %s (Tabela figurinhas)', DB_PATH)


# ============================================================
# AUTENTICAÇÃO ADMIN
# ============================================================

def verificar_admin():
    token = request.headers.get('X-Admin-Token', '')
    return token == ADMIN_TOKEN


# ============================================================
# ROTAS PÚBLICAS (Lucas, José, Fabiano)
# ============================================================

@app.route('/')
def index():
    logger.info('🏠 Servindo página de busca de figurinhas')
    return send_from_directory(STATIC_DIR, 'index.html')

@app.route('/api/figurinhas/buscar', methods=['GET'])
def buscar_figurinhas():
    """
    GET /api/figurinhas/buscar?q=BRA-10
    Retorna resultados do catálogo oficial.
    """
    query = request.args.get('q', '').strip()
    conn = get_db()
    
    if query:
        # Busca por código (exato) ou nome do jogador (parcial)
        pesquisa_like = f'%{query}%'
        rows = conn.execute(
            '''SELECT * FROM figurinhas 
               WHERE codigo = ? OR jogador LIKE ? 
               ORDER BY jogador ASC LIMIT 10''',
            (query.upper(), pesquisa_like)
        ).fetchall()
        logger.info('🔍 Busca por "%s": %d resultados', query, len(rows))
    else:
        # Se não houver query, não retorna nada ou os últimos adicionados
        rows = conn.execute('SELECT * FROM figurinhas ORDER BY id DESC LIMIT 5').fetchall()
        
    conn.close()

    resultado = [dict(row) for row in rows]
    return jsonify(resultado), 200


# ============================================================
# ROTAS ADMINISTRATIVAS (Ana, Geraldo/Curador)
# ============================================================

@app.route('/api/admin/figurinhas', methods=['POST'])
def cadastrar_figurinha():
    """POST /api/admin/figurinhas"""
    if not verificar_admin():
        return jsonify({'erro': 'Não autorizado'}), 401

    imagem_url = None

    if request.is_json:
        data = request.get_json(silent=True) or {}
        codigo = data.get('codigo', '').strip().upper()
        jogador = data.get('jogador', '').strip()
        tipo = data.get('tipo', '').strip()
        peso_oficial = data.get('peso_oficial', '').strip()
        marcas = data.get('marcas_seguranca', '').strip()
        imagem_url = data.get('imagem_url', '').strip() or None
    else:
        codigo = request.form.get('codigo', '').strip().upper()
        jogador = request.form.get('jogador', '').strip()
        tipo = request.form.get('tipo', '').strip()
        peso_oficial = request.form.get('peso_oficial', '').strip()
        marcas = request.form.get('marcas_seguranca', '').strip()
        
        # Processar upload de arquivo
        file = request.files.get('imagem')
        if file and file.filename != '':
            import re
            safe_code = re.sub(r'[^A-Za-z0-9_-]', '', codigo)
            _, ext = os.path.splitext(file.filename)
            if not ext:
                ext = '.png'
            filename = f"{safe_code}{ext.lower()}"
            uploads_dir = os.path.join(STATIC_DIR, 'uploads')
            if not os.path.exists(uploads_dir):
                os.makedirs(uploads_dir)
            file_path = os.path.join(uploads_dir, filename)
            file.save(file_path)
            imagem_url = f"/static/uploads/{filename}"

    if not all([codigo, jogador, tipo, peso_oficial, marcas]):
        return jsonify({'erro': 'Todos os campos são obrigatórios.'}), 400

    conn = get_db()
    try:
        conn.execute(
            '''INSERT INTO figurinhas (codigo, jogador, tipo, peso_oficial, marcas_seguranca, imagem_url)
               VALUES (?, ?, ?, ?, ?, ?)''',
            (codigo, jogador, tipo, peso_oficial, marcas, imagem_url)
        )
        conn.commit()
        logger.info('✅ Figurinha cadastrada: %s - %s', codigo, jogador)
        return jsonify({'mensagem': 'Sucesso!'}), 201
    except sqlite3.IntegrityError:
        return jsonify({'erro': 'Código já cadastrado.'}), 409
    finally:
        conn.close()

@app.route('/api/admin/figurinhas', methods=['GET'])
def listar_todas():
    if not verificar_admin():
        return jsonify({'erro': 'Não autorizado'}), 401

    conn = get_db()
    rows = conn.execute('SELECT * FROM figurinhas ORDER BY id DESC').fetchall()
    conn.close()
    
    return jsonify([dict(row) for row in rows]), 200

@app.route('/api/stats', methods=['GET'])
def stats():
    if not verificar_admin():
        return jsonify({'erro': 'Não autorizado'}), 401
    
    conn = get_db()
    total = conn.execute('SELECT COUNT(*) as total FROM figurinhas').fetchone()['total']
    conn.close()
    
    return jsonify({'total_figurinhas': total}), 200


# ============================================================
# INICIALIZAÇÃO
# ============================================================

if __name__ == '__main__':
    print('═' * 50)
    print('  🛡️ VEM — Sistema Anti-Falsificação de Figurinhas')
    print('  📦 Motor: Flask + SQLite (Offline-First)')
    print('═' * 50)
    init_db()
    app.run(host='0.0.0.0', port=5000, debug=True)
