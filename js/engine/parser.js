export class Parser {
    parse(workspaceElement) {
        const blocks = workspaceElement.querySelectorAll(':scope > .block');
        const commands = [];
        let i = 0;

        while (i < blocks.length) {
            const block = blocks[i];
            const type = block.dataset.type;
            const params = this.extractParams(block);

            if (type === 'repeat') {
                const nextBlock = blocks[i + 1];
                if (nextBlock) {
                    commands.push({
                        type: 'repeat',
                        params: params,
                        children: [this.parseBlock(nextBlock)]
                    });
                } else {
                    commands.push({
                        type: 'repeat',
                        params: params,
                        children: []
                    });
                }
                i++;
            } else {
                commands.push(this.parseBlock(block));
            }

            i++;
        }

        return commands;
    }

    parseBlock(blockElement) {
        const type = blockElement.dataset.type;
        const params = this.extractParams(blockElement);

        return {
            type,
            params,
            children: []
        };
    }

    extractParams(blockElement) {
        const params = {};
        const inputs = blockElement.querySelectorAll('.block-input');

        inputs.forEach(input => {
            const paramName = input.dataset.param;
            if (paramName) {
                const value = input.value;
                params[paramName] = isNaN(value) ? value : Number(value);
            }
        });

        return params;
    }
}
