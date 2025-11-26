import sqlite3

DATABASE = 'tree.db'

def get_db_connection():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    with open('schema.sql') as f:
        conn.executescript(f.read())
    conn.commit()
    trees = conn.execute('SELECT * FROM trees').fetchall()
    if not trees:
        conn.execute('INSERT INTO trees (name) VALUES (?)', ('Default Tree',))
        conn.commit()
        tree_id = conn.execute('SELECT id FROM trees WHERE name = ?', ('Default Tree',)).fetchone()['id']
        add_node('Root', None, tree_id)

    conn.close()

def get_all_trees():
    conn = get_db_connection()
    trees = conn.execute('SELECT * FROM trees').fetchall()
    conn.close()
    return [dict(row) for row in trees]

def add_tree(name):
    conn = get_db_connection()
    try:
        conn.execute('INSERT INTO trees (name) VALUES (?)', (name,))
        conn.commit()
        tree_id = conn.execute('SELECT id FROM trees WHERE name = ?', (name,)).fetchone()['id']
        add_node('Root', None, tree_id)
    except sqlite3.IntegrityError:
        pass
    finally:
        conn.close()

def get_nodes_by_tree(tree_id):
    conn = get_db_connection()
    nodes = conn.execute('SELECT * FROM nodes WHERE tree_id = ?', (tree_id,)).fetchall()
    conn.close()
    return [dict(row) for row in nodes]

def add_node(name, parent_id, tree_id):
    conn = get_db_connection()
    conn.execute('INSERT INTO nodes (name, parent_id, tree_id) VALUES (?, ?, ?)', (name, parent_id, tree_id))
    conn.commit()
    conn.close()

def clear_all_nodes(tree_id):
    conn = get_db_connection()
    conn.execute('DELETE FROM nodes WHERE tree_id = ?', (tree_id,))
    conn.commit()
    add_node('Root', None, tree_id)
    conn.close()
