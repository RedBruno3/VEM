# -*- coding: utf-8 -*-
"""
VEM — Testes do Validador de Figurinhas
QA Agent: Tiago · Padrão AAA
"""

import os
import sys
import json
import sqlite3
import tempfile
import unittest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from app import app, DB_PATH, ADMIN_TOKEN

class TestValidadorFigurinhas(unittest.TestCase):

    def setUp(self):
        self.db_fd, self.db_path = tempfile.mkstemp(suffix='.db')
        app.config['TESTING'] = True

        import app as app_module
        self._original_db_path = app_module.DB_PATH
        app_module.DB_PATH = self.db_path

        self.client = app.test_client()

        conn = sqlite3.connect(self.db_path)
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
        # Insert base data
        conn.execute(
            '''INSERT INTO figurinhas (codigo, jogador, tipo, peso_oficial, marcas_seguranca, imagem_url) 
               VALUES (?, ?, ?, ?, ?, ?)''',
            ('BRA-10', 'Neymar Jr', 'Ouro', '1.14g', 'Reflexo cruzado no fundo.', None)
        )
        conn.commit()
        conn.close()

    def tearDown(self):
        import app as app_module
        app_module.DB_PATH = self._original_db_path
        os.close(self.db_fd)
        os.unlink(self.db_path)


    # --- Testes Busca Pública ---

    def test_busca_por_codigo_exato(self):
        """GET /api/figurinhas/buscar deve retornar a figurinha pelo código"""
        resp = self.client.get('/api/figurinhas/buscar?q=BRA-10')
        self.assertEqual(resp.status_code, 200)
        data = resp.get_json()
        self.assertEqual(len(data), 1)
        self.assertEqual(data[0]['jogador'], 'Neymar Jr')

    def test_busca_parcial_nome(self):
        """GET /api/figurinhas/buscar deve retornar a figurinha pelo nome parcial"""
        resp = self.client.get('/api/figurinhas/buscar?q=Neymar')
        self.assertEqual(resp.status_code, 200)
        data = resp.get_json()
        self.assertEqual(len(data), 1)
        self.assertEqual(data[0]['codigo'], 'BRA-10')

    def test_busca_vazia(self):
        """GET /api/figurinhas/buscar sem match não retorna nada"""
        resp = self.client.get('/api/figurinhas/buscar?q=INEXISTENTE')
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(len(resp.get_json()), 0)


    # --- Testes Admin ---

    def test_cadastro_figurinha_sucesso(self):
        """POST /api/admin/figurinhas com token válido cadastra."""
        payload = {
            'codigo': 'ARG-10',
            'jogador': 'Messi',
            'tipo': 'Prata',
            'peso_oficial': '1.12g',
            'marcas_seguranca': 'Borda com textura fosca.'
        }
        resp = self.client.post('/api/admin/figurinhas', json=payload, headers={'X-Admin-Token': ADMIN_TOKEN})
        self.assertEqual(resp.status_code, 201)

        # Verifica banco
        conn = sqlite3.connect(self.db_path)
        row = conn.execute("SELECT * FROM figurinhas WHERE codigo='ARG-10'").fetchone()
        conn.close()
        self.assertIsNotNone(row)

    def test_cadastro_codigo_duplicado(self):
        """POST /api/admin/figurinhas com codigo duplicado deve retornar 409."""
        payload = {
            'codigo': 'BRA-10', # Já existe no setUp
            'jogador': 'Outro Jogador',
            'tipo': 'Base',
            'peso_oficial': '1g',
            'marcas_seguranca': 'Nenhuma.'
        }
        resp = self.client.post('/api/admin/figurinhas', json=payload, headers={'X-Admin-Token': ADMIN_TOKEN})
        self.assertEqual(resp.status_code, 409)

    def test_cadastro_sem_token(self):
        """POST /api/admin/figurinhas sem token 401."""
        resp = self.client.post('/api/admin/figurinhas', json={'codigo': 'XXX'})
        self.assertEqual(resp.status_code, 401)

if __name__ == '__main__':
    unittest.main()
