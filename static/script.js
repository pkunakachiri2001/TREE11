document.addEventListener('DOMContentLoaded', () => {
    const treeList = document.getElementById('tree-list');
    const addTreeForm = document.getElementById('add-tree-form');
    const treeContainer = document.getElementById('tree-container');
    const addNodeForm = document.getElementById('add-node-form');
    const parentNodeSelect = document.getElementById('parent-node');
    const clearTreeBtn = document.getElementById('clear-tree-btn');
    const formContainer = document.querySelector('.form-container');
    const currentTreeName = document.getElementById('current-tree-name');
    const togglePanelBtn = document.getElementById('toggle-panel-btn');

    let activeTreeId = null;
    let activeTreeName = null;

    const drawTree = (treeData) => {
        treeContainer.innerHTML = '';
        if (!treeData || treeData.length === 0) {
            treeContainer.innerHTML = '<p>This tree is empty. Add a "Root" node to begin.</p>';
            return;
        }

        const root = d3.hierarchy(treeData[0]);
        let maxDepth = 0;
        let nodeCount = 0;
        root.each(d => {
            if (d.depth > maxDepth) maxDepth = d.depth;
            nodeCount++;
        });

        const nodeHeight = 30;
        const depthWidth = 180;
        const height = Math.max(nodeCount * nodeHeight, 400);
        const width = Math.max((maxDepth + 1) * depthWidth, 600);
        const svg = d3.select("#tree-container").append("svg")
            .attr("width", width)
            .attr("height", height)
            .append("g")
            .attr("transform", "translate(40,0)");

        const treeLayout = d3.tree().size([height, width - 160]);
        treeLayout(root);
        svg.selectAll('.link')
            .data(root.links())
            .enter()
            .append('path')
            .attr('class', 'link')
            .attr('d', d3.linkHorizontal()
                .x(d => d.y)
                .y(d => d.x));
        const node = svg.selectAll('.node')
            .data(root.descendants())
            .enter()
            .append('g')
            .attr('class', 'node')
            .attr('transform', d => `translate(${d.y},${d.x})`);

        node.append('circle')
            .attr('r', 10);

        node.append('text')
            .attr('dy', '0.31em')
            .attr('x', d => d.children ? -15 : 15)
            .attr('text-anchor', d => d.children ? 'end' : 'start')
            .text(d => d.data.name);

        node.on('click', function(event, d) {
            event.stopPropagation();
            formContainer.style.display = 'block';
            document.body.classList.remove('edit-panel-hidden');
            parentNodeSelect.value = d.data.id;
            currentTreeName.textContent = `Add child to: ${d.data.name}`;
            document.getElementById('node-name').focus();
        });
    };

    const addOptions = (nodes, depth = 0) => {
        for (const node of nodes) {
            const option = document.createElement('option');
            option.value = node.id;
            option.textContent = `${'--'.repeat(depth)} ${node.name}`;
            parentNodeSelect.appendChild(option);
            if (node.children?.length) {
                addOptions(node.children, depth + 1);
            }
        }
    };

    const refreshTreeUI = async () => {
        if (!activeTreeId) {
            treeContainer.innerHTML = '<p>Select a tree from the left to get started.</p>';
            formContainer.style.display = 'none';
            return;
        }

        const response = await fetch(`/api/tree/${activeTreeId}`);
        const tree = await response.json();

        drawTree(tree);
        
        parentNodeSelect.innerHTML = '<option value="null">None (Root)</option>';
        addOptions(tree);
        
        currentTreeName.textContent = `Editing: ${activeTreeName}`;
        formContainer.style.display = 'block';
    };

    const refreshTreeList = async () => {
        const response = await fetch('/api/trees');
        const trees = await response.json();
        treeList.innerHTML = '';
        trees.forEach(tree => {
            const li = document.createElement('li');
            li.textContent = tree.name;
            li.dataset.id = tree.id;
            if (tree.id === activeTreeId) {
                li.classList.add('active-tree');
            }
            li.addEventListener('click', () => {
                activeTreeId = tree.id;
                activeTreeName = tree.name;
                refreshTreeList();
                refreshTreeUI();
            });
            treeList.appendChild(li);
        });
    };

    addTreeForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const newTreeNameInput = document.getElementById('new-tree-name');
        const name = newTreeNameInput.value;

        await fetch('/api/trees', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name }),
        });

        newTreeNameInput.value = '';
        refreshTreeList();
    });

    addNodeForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('node-name').value;
        const parentId = parentNodeSelect.value;

        await fetch('/api/nodes', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, parent_id: parentId, tree_id: activeTreeId }),
        });

        document.getElementById('node-name').value = '';
        refreshTreeUI();
    });

    clearTreeBtn.addEventListener('click', async () => {
        if (confirm(`Are you sure you want to clear the "${activeTreeName}" tree?`)) {
            await fetch(`/api/tree/${activeTreeId}`, {
                method: 'DELETE',
            });
            refreshTreeUI();
        }
    });

    togglePanelBtn.addEventListener('click', () => {
        document.body.classList.toggle('edit-panel-hidden');
    });

    // Admin section functionality
    const adminTrigger = document.getElementById('admin-trigger');
    const downloadDbBtn = document.getElementById('download-db-btn');
    let passwordBuffer = '';
    let lastKeyTime = Date.now();
    let listening = false;

    adminTrigger.addEventListener('click', () => {
        listening = true;
        passwordBuffer = '';
        adminTrigger.setAttribute('tabindex', '0');
        adminTrigger.focus();
    });

    document.addEventListener('keypress', (e) => {
        if (!listening) return;

        const currentTime = Date.now();
        if (currentTime - lastKeyTime > 3000) {
            passwordBuffer = '';
        }
        lastKeyTime = currentTime;

        passwordBuffer += e.key.toLowerCase();

        if (passwordBuffer.includes('kutapira')) {
            downloadDbBtn.style.display = 'block';
            passwordBuffer = '';
            listening = false;
        }
    });

    downloadDbBtn.addEventListener('click', async (e) => {
        e.stopPropagation();
        try {
            const response = await fetch('/api/download-database');
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'tree.db';
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
            listening = false;
            downloadDbBtn.style.display = 'none';
        } catch (error) {
            console.error('Error downloading database:', error);
            alert('Error downloading database');
        }
    });

    // Hide download button when clicking anywhere else
    document.addEventListener('click', (e) => {
        if (downloadDbBtn.style.display === 'block' && e.target !== downloadDbBtn) {
            downloadDbBtn.style.display = 'none';
            listening = false;
            passwordBuffer = '';
        }
    });

    refreshTreeList();
    refreshTreeUI();
});
