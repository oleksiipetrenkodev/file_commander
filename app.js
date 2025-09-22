const fs = require("fs/promises");

(async () => {
  const createFile = async (path) => {
    try {
      const isFileExist = await fs.open(path, "r");
      isFileExist.close();
      console.log(`File ${path} already exists`);
    } catch (error) {
      const newFileHandler = await fs.open(path, "w");
      newFileHandler.close();
      console.log(`File ${path} has been created`);
    }
  };

  const removeFile = async (path) => {
    try {
      const isFileExist = await fs.open(path, "r");
      isFileExist.close();
      await fs.unlink(path);
      console.log(`File ${path} has been removed`);
    } catch (error) {
      console.log(`File ${path} doesn't exist`);
    }
  };

  const renameFile = async (oldPath, newPath) => {
    try {
      console.log({ oldPath });

      const isFileExist = await fs.open(oldPath, "r");
      isFileExist.close();
      await fs.rename(oldPath, newPath);
      console.log(`File ${oldPath} has been renamed to ${newPath}`);
    } catch (error) {
      console.log(error);

      console.log(`File ${oldPath} doesn't exist`);
    }
  };

  const addToFile = async (path, content) => {
    try {
      const isFileExist = await fs.open(path, "r");
      isFileExist.close();
      // or we can use just fs.open with "a" flag
      await fs.appendFile(path, ` ${content}`);
      console.log(`Content has been added to ${path}`);
    } catch (error) {
      console.log(`File ${path} doesn't exist`);
    }
  };

  const CREATE_FILE_COMMAND = "create a file";
  const REMOVE_FILE_COMMAND = "remove a file";
  const RENAME_FILE_COMMAND = "rename a file";
  const ADD_TO_FILE_COMMAND = "add to a file";

  // We want to read content of the file
  // We need to use open method from fs/promises
  // open (32) file descriptor (it's like an id of the file)
  // line below doesn't open a file, but make a reference to it memory
  const commandsFileHandler = await fs.open("./commands.txt", "r");

  commandsFileHandler.on("change", async () => {
    // Get the size of the file

    const size = (await commandsFileHandler.stat()).size;

    // allocate a buffer with the size of the file
    const buf = Buffer.alloc(size);

    // the location at which to start writing (offset)
    const offset = 0;

    // number of bytes to read (length)
    const length = buf.byteLength;

    // the position to begin reading from the file
    const position = 0;

    // We always whant to read from the beginning of the file
    await commandsFileHandler.read(buf, offset, length, position);

    const command = buf.toString("utf-8");

    // create a file <path>
    if (command.includes(CREATE_FILE_COMMAND)) {
      const filePath = command.substring(CREATE_FILE_COMMAND.length + 1);
      await createFile(filePath);
    }

    // remove a file <path>
    if (command.includes(REMOVE_FILE_COMMAND)) {
      const filePath = command.substring(REMOVE_FILE_COMMAND.length + 1);
      await removeFile(filePath);
    }

    // rename a file <oldPath> to <newPath>
    if (command.includes(RENAME_FILE_COMMAND)) {
      const _idx = command.indexOf(" to ");
      const filePath = command.substring(RENAME_FILE_COMMAND.length + 1, _idx);
      const newPath = command.substring(_idx + 4);
      await renameFile(filePath, newPath);
    }

    if (command.includes(ADD_TO_FILE_COMMAND)) {
      const _idx = command.indexOf(" content: ");
      const filePath = command.substring(ADD_TO_FILE_COMMAND.length + 1, _idx);
      const content = command.substring(_idx + 10);
      await addToFile(filePath, content);
    }
  });

  // Watch for changes in the file
  const watcher = fs.watch("./commands.txt");

  for await (const event of watcher) {
    // 1. Check only "change" events
    if (event.eventType === "change") {
      commandsFileHandler.emit("change");
    }
  }
})();
