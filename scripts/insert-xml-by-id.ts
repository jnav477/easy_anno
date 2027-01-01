import format from "xml-formatter";
import { load } from "cheerio";

export function insert_xml_by_id(xml_content: string, target_id: string, new_element: string): string {
  const $ = load(xml_content, { xml: true });
  const target_element = $(`#${target_id}`);

  if (target_element.length === 0)
    throw new Error(`Element with id="${target_id}" not found.`);

  target_element.append(new_element);

  return format($.xml(), { // Fixes indentation problems after inserting
    indentation: "\t",
    collapseContent: false,
  });
}