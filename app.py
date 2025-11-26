from flask import Flask, jsonify, request, render_template
import database as db

app = Flask(__name__)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/trees', methods=['GET'])
def get_trees():
    trees = db.get_all_trees()
    return jsonify(trees)

@app.route('/api/trees', methods=['POST'])
def create_tree():
    data = request.get_json()
    name = data.get('name')
    if not name:
        return jsonify({'error': 'Tree name is required'}), 400
    db.add_tree(name)
    return jsonify({'status': 'success'}), 201

@app.route('/api/tree/<int:tree_id>', methods=['GET'])
def get_tree(tree_id):
    nodes = db.get_nodes_by_tree(tree_id)
    nodes_by_id = {node['id']: node for node in nodes}
    
    tree = []
    for node in nodes:
        if node['parent_id'] is None:
            tree.append(node)
        else:
            parent = nodes_by_id.get(node['parent_id'])
            if parent:
                if 'children' not in parent:
                    parent['children'] = []
                parent['children'].append(node)
    return jsonify(tree)

@app.route('/api/nodes', methods=['POST'])
def create_node():
    data = request.get_json()
    name = data.get('name')
    parent_id = data.get('parent_id')
    tree_id = data.get('tree_id')
    
    if not name or not tree_id:
        return jsonify({'error': 'Name and tree_id are required'}), 400
        
    if parent_id == 'null' or parent_id == 0:
        parent_id = None

    db.add_node(name, parent_id, tree_id)
    return jsonify({'status': 'success'}), 201

@app.route('/api/tree/<int:tree_id>', methods=['DELETE'])
def clear_tree(tree_id):
    db.clear_all_nodes(tree_id)
    return jsonify({'status': 'success'}), 200

@app.route('/api/download-database', methods=['GET'])
def download_database():
    from flask import send_file
    import os
    db_path = os.path.join(os.path.dirname(__file__), 'tree.db')
    return send_file(db_path, as_attachment=True, download_name='tree.db')

if __name__ == '__main__':
    db.init_db()
    app.run(debug=True)
