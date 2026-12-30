package main

import (
	"log"
	"mime"
	"net/http"
)

func main() {
	mime.AddExtensionType(".glb", "model/gltf-binary")
	fs := http.FileServer(http.Dir("."))
	handler := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if len(r.URL.Path) >= 8 && r.URL.Path[:8] == "/assets/" {
			w.Header().Set("Cache-Control", "public, max-age=86400")
		} else {
			w.Header().Set("Cache-Control", "no-store")
		}
		fs.ServeHTTP(w, r)
	})
	log.Println("Serving on http://localhost:8000")
	log.Fatal(http.ListenAndServe(":8000", handler))
}

