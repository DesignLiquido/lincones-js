import { AvaliadorSintatico, AvaliadorSintaticoSqlAnsi } from '../fontes/avaliador-sintatico';
import { Criar } from '../fontes/comandos';
import { Lexador, LexadorSqlAnsi } from '../fontes/lexador';
import { TradutorSqlAnsi } from '../fontes/tradutor';
import { TradutorReversoSqlAnsi } from '../fontes/tradutor/tradutor-reverso-sql-ansi';

/** Simula um empacotador que renomeia uma classe (por exemplo, `Criar2`). */
function comNomeTrocado<T>(classe: Function, acao: () => T): T {
    const original = Object.getOwnPropertyDescriptor(classe, 'name') as PropertyDescriptor;
    Object.defineProperty(classe, 'name', { value: `${classe.name}2`, configurable: true });
    try {
        return acao();
    } finally {
        Object.defineProperty(classe, 'name', original);
    }
}

describe('Tradutores com classes renomeadas por empacotadores', () => {
    it('o tradutor para SQL despacha comandos pela classe, e não pelo nome', () => {
        const retornoLexador = new Lexador().mapear(['CRIAR TABELA clientes (id INTEIRO CHAVE PRIMARIA)']);
        const comandos = new AvaliadorSintatico().analisar(retornoLexador).comandos;
        const tradutor = new TradutorSqlAnsi();
        const esperado = tradutor.traduzir(comandos);

        const resultado = comNomeTrocado(Criar, () => tradutor.traduzir(comandos));

        expect(resultado).toBe(esperado);
        expect(resultado).toContain('CREATE TABLE clientes');
    });

    it('o tradutor reverso despacha comandos pela classe, e não pelo nome', () => {
        const retornoLexador = new LexadorSqlAnsi().mapear(['CREATE TABLE clientes (id INT PRIMARY KEY)']);
        const comandos = new AvaliadorSintaticoSqlAnsi().analisar(retornoLexador).comandos;
        const tradutor = new TradutorReversoSqlAnsi();
        const esperado = tradutor.traduzir(comandos);

        const resultado = comNomeTrocado(Criar, () => tradutor.traduzir(comandos));

        expect(resultado).toBe(esperado);
        expect(resultado).toContain('CRIAR TABELA clientes');
    });
});
