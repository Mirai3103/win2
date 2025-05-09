// build.ts
await Bun.build({
	entrypoints: ["./src/index.ts"],
	outdir: "./out",
	target: "bun", // 🎯 build cho Windows x64
	bytecode: true, // 🎯 build cho Windows x64
});

// bun build --compile --minify  --bytecode ./src/index.ts --outfile app.exe  --target=bun-windows-x64
