import Link from "next/link"
import { IconEmail, IconLocal, IconTelefone } from "../Icons/icons"
import "./footer.css"

const ANO = new Date().getFullYear()

export default function Footer() {
    return (
        <footer className="rodape">
            <div className="rodape-inner">
                <div className="rodape-marca-col">
                    <Link href="/" className="rodape-marca">
                        Na<span className="marca-destaque">Via</span>
                    </Link>
                    <p className="rodape-descricao">
                        Locação de veículos premium com frota nova, seguro completo e atendimento 24 horas.
                    </p>
                </div>

                <nav className="rodape-col" aria-label="Navegação do rodapé">
                    <h3 className="rodape-titulo">Navegação</h3>
                    <Link href="/catalogo" className="rodape-link">Catálogo</Link>
                    <Link href="/sobre" className="rodape-link">Sobre a NaVia</Link>
                    <Link href="/contato" className="rodape-link">Contato</Link>
                    <Link href="/login" className="rodape-link">Minha conta</Link>
                </nav>

                <div className="rodape-col">
                    <h3 className="rodape-titulo">Atendimento</h3>
                    <a href="tel:08007779000" className="rodape-link rodape-contato">
                        <IconTelefone /> 0800 777 9000
                    </a>
                    <a href="mailto:contato@navia.com.br" className="rodape-link rodape-contato">
                        <IconEmail /> contato@navia.com.br
                    </a>
                    <span className="rodape-contato rodape-texto">
                        <IconLocal /> Av. Paulista, 1000 · São Paulo
                    </span>
                </div>
            </div>

            <div className="rodape-base">
                <span>© {ANO} NaVia Locadora de Veículos. Todos os direitos reservados.</span>
                <span className="rodape-base-links">
                    <Link href="/contato">Termos de uso</Link>
                    <Link href="/contato">Privacidade</Link>
                </span>
            </div>
        </footer>
    )
}
