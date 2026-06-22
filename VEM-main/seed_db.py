# -*- coding: utf-8 -*-
import os
import sqlite3

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, 'database.db')

def seed():
    conn = sqlite3.connect(DB_PATH)
    conn.execute('''
        CREATE TABLE IF NOT EXISTS figurinhas (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            codigo TEXT UNIQUE NOT NULL,
            jogador TEXT NOT NULL,
            tipo TEXT NOT NULL,
            peso_oficial TEXT NOT NULL,
            marcas_seguranca TEXT NOT NULL,
            timestamp TEXT NOT NULL DEFAULT (datetime('now'))
        )
    ''')
    
    # List of test/mock figurines
    figurinhas_teste = [
        ("BRA-10", "Neymar Jr", "Extra Gold", "1.14g", "Borda dourada brilhante com efeito arco-iris e micro-inscricoes 'CBF' na assinatura."),
        ("ARG-10", "Lionel Messi", "Legend", "1.15g", "Efeito prismatico 3D de alta intensidade, relevo na assinatura e marca d'agua da AFA."),
        ("POR-07", "Cristiano Ronaldo", "Chrome", "1.13g", "Fundo cromado espelhado com micro-inscricoes 'CR7' na borda superior."),
        ("FRA-10", "Kylian Mbappe", "Ouro", "1.14g", "Textura de escamas reflexivas no fundo e borda dourada fosca."),
        ("BRA-01", "Alisson Becker", "Base", "1.08g", "Fundo azul padrao com textura lisa brilhante, sem holograma."),
        ("CRO-10", "Luka Modric", "Prata", "1.11g", "Efeito prismatico linear e relevo suave no escudo da Federacao Croata."),
        ("SEN-10", "Sadio Mane", "Base", "1.07g", "Fundo verde padrao e papel brilhante simples de alta gramatura.")
    ]

    print("Semeando figurinhas no banco de dados...")
    inserted_count = 0
    ignored_count = 0
    for codigo, jogador, tipo, peso, marcas in figurinhas_teste:
        try:
            conn.execute(
                '''INSERT INTO figurinhas (codigo, jogador, tipo, peso_oficial, marcas_seguranca)
                   VALUES (?, ?, ?, ?, ?)''',
                (codigo, jogador, tipo, peso, marcas)
            )
            print(f"[NEW] {codigo} - {jogador}")
            inserted_count += 1
        except sqlite3.IntegrityError:
            conn.execute(
                '''UPDATE figurinhas 
                   SET jogador = ?, tipo = ?, peso_oficial = ?, marcas_seguranca = ?
                   WHERE codigo = ?''',
                (jogador, tipo, peso, marcas, codigo)
            )
            print(f"[UPDATE] {codigo} - {jogador}")
            ignored_count += 1
            
    conn.commit()
    conn.close()
    print(f"Concluido! {inserted_count} figurinhas novas inseridas, {ignored_count} atualizadas.")

if __name__ == '__main__':
    seed()
