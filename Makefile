PYTHON ?= python3
PORT   ?= 8765
OUT    ?= site

.PHONY: help sync code check verify test serve clean

help:
	@echo "ConchetuFight 3.0 — espejo local"
	@echo ""
	@echo "  make sync     Extrae o actualiza el espejo completo en $(OUT)/jugar/"
	@echo "  make code     Actualiza solo el código (rápido, ~6 MB)"
	@echo "  make check    Comprueba si upstream cambió (no toca el espejo)"
	@echo "  make verify   Verifica la integridad del espejo local"
	@echo "  make test     Ejecuta las pruebas unitarias"
	@echo "  make serve    Sirve el espejo en http://127.0.0.1:$(PORT)/jugar/"
	@echo "  make clean    Borra el espejo local ($(OUT)/jugar/)"
	@echo ""
	@echo "Variables: PYTHON=$(PYTHON) PORT=$(PORT) OUT=$(OUT)"

sync:
	$(PYTHON) scrape.py sync --out $(OUT)

code:
	$(PYTHON) scrape.py sync --only code --out $(OUT)

check:
	$(PYTHON) scrape.py check --out $(OUT)

verify:
	$(PYTHON) scrape.py verify --out $(OUT)

test:
	$(PYTHON) -m unittest discover -s tests -v

serve:
	$(PYTHON) serve.py --port $(PORT) --dir $(OUT)

clean:
	rm -rf $(OUT)/jugar
