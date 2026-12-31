import { create } from "xmlbuilder2";
import { help_menu_items } from "@/src/help/help_menu_items";
import fs from "fs";
import * as cheerio from "cheerio";
import format from "xml-formatter";

// TODO: Handle file paths better
function create_help(output_path: string) {
  const help_table: string = create_help_table(help_menu_items.length, help_menu_items[0].length);
  let help_xml: string = fs.readFileSync('./assets/panorama/layout/custom_game/help_partial.xml', 'utf8'); 
  help_xml = insert_xml_by_id(help_xml, "main", help_table);
  fs.writeFileSync(output_path, help_xml);
}

function create_help_table(rows: number, cols: number) {
  const table = create()
    .ele("Panel", {
      id: "help-table",
      class: "table",
    });

  for (let row = 0; row < rows; row++) {
    const row_panel = table.ele("Panel", {
      class: "table-row",
    });

    const cell_class = `table-cell table-cell--${row === 0 ? "header" : "data"}`;

    for (let col = 0; col < cols; col++)
      row_panel.ele("Label", get_cell_object(cell_class, row, col));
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

function insert_xml_by_id(xml_content: string, target_id: string, new_element: string): string {
  const $ = cheerio.load(xml_content, { xml: true });
  const target_element = $(`#${target_id}`);

  if (target_element.length === 0)
    throw new Error(`Element with id="${target_id}" not found.`);

  target_element.append(new_element);

  return format($.xml(), { // Fixes indentation problems after inserting
    indentation: "\t",
    collapseContent: false,
  });
}

// TODO: Pull to external config 
create_help("C:/Program Files (x86)/Steam/steamapps/common/Counter-Strike Global Offensive/content/csgo_addons/easy_anno/panorama/layout/custom_game/help.xml");
