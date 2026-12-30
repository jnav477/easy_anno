import { create } from "xmlbuilder2";
import { help_menu_items } from "../src/help/help_menu_items";
import fs from "fs";

function create_help_table(rows: number, cols: number) {
  const table = create()
    .ele("Panel", {
      id: "help-table",
      class: "table",
    });

  for (let row = 0; row < rows; row++) {
    const rowPanel = table.ele("Panel", {
      class: "table-row",
    });

    const cell_class = `table-cell table-cell--${row === 0 ? "header" : "data"}`;

    for (let col = 0; col < cols; col++)
      rowPanel.ele("Label", get_cell_object(cell_class, row, col));
  }

  return table.end({
    prettyPrint: true,
    headless: true, // omit <?xml ... ?>
  });
}

function get_cell_object(cell_class: string, row: number, col: number) {
  return {
    id: `table-row${row}-col${col}`,
    class: cell_class,
    text: "{s:text}",
  };
}

const help_table = create_help_table(help_menu_items.length, help_menu_items[0].length)
fs.writeFileSync('help-table.xml', help_table);
