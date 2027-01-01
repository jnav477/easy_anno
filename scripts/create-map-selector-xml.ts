import fs from "fs";
import { create } from "xmlbuilder2";
import { insert_xml_by_id } from "./insert-xml-by-id";

// TODO: Handle file paths better
export function create_map_selector_xml(map_selector_partial_path: string, supported_maps: string[], output_path: string) {
  const map_button_grid: string = get_map_button_grid_xml_string(supported_maps);
  let map_selector_xml: string = fs.readFileSync(map_selector_partial_path, 'utf8');
  map_selector_xml = insert_xml_by_id(map_selector_xml, "main", map_button_grid);
  fs.writeFileSync(output_path, map_selector_xml);
}

function get_map_button_grid_xml_string(supported_maps: string[]): string {
  const builder = create()
    .ele("Panel", {
      id: "map-button-grid",
      class: "button-grid",
    });

  for (const map of supported_maps) {
    const button = builder.ele("Button", {
      class: "button-grid--button",
      id: `map-selector--${map}`
    });

    // button.ele("Image", { src: `file://{resources}/images/map_icons/${map}_icon.svg`});
    button.ele("Label", { text: map, class: "button-grid--label" });
  }

  return builder.end({
    prettyPrint: true,
    headless: true, // omit <?xml ... ?>
  });
}
