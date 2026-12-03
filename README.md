# easy_anno
easy_anno is a tool designed to make creating and saving map guide annotations less of a hassle. Written in Counter-Strike 2's new JavaScript-based API, easy_anno provides a set of custom chat commands which simplify the process of creating annotations, automating repetitive tasks by taking advantage of game event hooks and managing internal state.

- [Download easy_anno from the Steam Workshop](https://steamcommunity.com/sharedfiles/filedetails/?id=3630988073)
- [Watch the easy_anno demonstration video on YouTube](https://youtu.be/DPoonBCAjiw)

## Building

1. Clone the repository
2. Navigate to the project directory.
3. Run `npm install` to install the dependencies.
4. `npm build` outputs JavaScript file directly to easy_anno addon folder 
5. `npm start` builds and starts a nodemon watch server allowing hot reload in-game on file changes 