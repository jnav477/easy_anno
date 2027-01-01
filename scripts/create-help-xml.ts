import fs from "fs";
import { create } from "xmlbuilder2";
import { help_menu_items } from "@/src/help/help_menu_items";
import { insert_xml_by_id } from "./insert-xml-by-id";

// TODO: Handle file paths better
export function create_help_xml(help_partial_path: string, output_path: string) {
  const help_table: string = get_help_table_xml_string(help_menu_items.length, help_menu_items[0].length);
  let help_xml: string = fs.readFileSync(help_partial_path, 'utf8');
  help_xml = insert_xml_by_id(help_xml, "main", help_table);
  fs.writeFileSync(output_path, help_xml);
}

function get_help_table_xml_string(rows: number, cols: number): string {
  const builder = create()
    .ele("Panel", {
      id: "help-table",
      class: "table",
    });

  for (let row = 0; row < rows; row++) {
    const row_panel = builder.ele("Panel", {
      class: "table-row",
    });

    const cell_class = `table-cell table-cell--${row === 0 ? "header" : "data"}`;

    for (let col = 0; col < cols; col++)
      row_panel.ele("Label", get_cell_properties(cell_class, row, col));
  }

  return builder.end({
    prettyPrint: true,
    headless: true, // omit <?xml ... ?>
  });
}

function get_cell_properties(cell_class: string, row: number, col: number) {
  return {
    id: `table-row${row}-col${col}`,
    class: cell_class,
    text: "{s:text}",
  };
}
