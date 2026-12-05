var GLOBAL_URL;
var mes = 0;
var ano;
var totalseg;
var totalter;
var totalqua;
var totalqui;
var totalsex;
var totalsab;
var totaldom;
var total;
var nseg;
var nter;
var nqua;
var nqui;
var nsex;
var nsab;
var ndom;
var datesseg = [];
var datester = [];
var datesqua = [];
var datesqui = [];
var datessex = [];
var datessab = [];
var datesdom = [];

$(document).ready(function () {
    $.ajaxSetup({
        cache: false,
    });
    GLOBAL_URL = $('#URL').val();
    inicializarProcedimentoOci();
}); 

function atualizarBotaoTema(darkTheme) {
    var $botao = $('#btn-toggle-dark-theme');
    if (!$botao.length) return;

    var rotulo = darkTheme ? 'Tema claro' : 'Tema escuro';
    var icone = darkTheme ? 'glyphicon-sunglasses' : 'glyphicon-adjust';
    $botao.attr('data-dark-theme', darkTheme ? '1' : '0')
        .attr('title', rotulo)
        .attr('aria-label', rotulo)
        .find('.theme-toggle-label').text(rotulo);
    $botao.find('.glyphicon')
        .removeClass('glyphicon-adjust glyphicon-sunglasses')
        .addClass(icone);
}

$(document).on('click', '#btn-toggle-dark-theme', function (evento) {
    evento.preventDefault();

    var $botao = $(this);
    var $body = $('body');
    var temaAnterior = $body.hasClass('theme-dark');
    var novoTema = !temaAnterior;
    var urlBase = window.GLOBAL_URL || $('#URL').val() || '';

    $body.toggleClass('theme-dark', novoTema);
    atualizarBotaoTema(novoTema);
    $botao.prop('disabled', true);

    $.ajax({
        url: urlBase + 'Loginadm/toggleDarkTheme',
        type: 'POST',
        dataType: 'json',
        data: { darkTheme: novoTema ? 1 : 0 }
    }).done(function (resposta) {
        if (!resposta || resposta.erro) {
            $body.toggleClass('theme-dark', temaAnterior);
            atualizarBotaoTema(temaAnterior);
            BootstrapDialog.alert({
                cssClass: 'sm-dialog',
                type: BootstrapDialog.TYPE_DANGER,
                title: 'Tema não alterado',
                message: (resposta && resposta.mensagem) || 'Não foi possível salvar a preferência do tema.'
            });
        }
    }).fail(function (xhr) {
        var resposta = {};
        try {
            resposta = JSON.parse(xhr.responseText || '{}');
        } catch (ex) {
            resposta = {};
        }

        $body.toggleClass('theme-dark', temaAnterior);
        atualizarBotaoTema(temaAnterior);
        BootstrapDialog.alert({
            cssClass: 'sm-dialog',
            type: BootstrapDialog.TYPE_DANGER,
            title: 'Tema não alterado',
            message: resposta.mensagem || 'Falha de comunicação ao salvar a preferência do tema.'
        });
    }).always(function () {
        $botao.prop('disabled', false);
    });
});

$(document).on('click', '.btn-abrir-pasta-oci', function (evento) {
    evento.preventDefault();

    var $botao = $(this);
    var urlPasta = $botao.attr('href') || '';
    var caminhoPasta = $botao.attr('data-pasta-unc') || '';

    // O Chrome normalmente bloqueia a abertura direta de file:// a partir de
    // uma página HTTPS. Ainda tentamos abrir a pasta, mas deixamos o caminho
    // UNC pronto para o usuário abrir no Explorador de Arquivos.
    if (urlPasta) {
        try {
            window.open(urlPasta, '_blank');
        } catch (erro) {
            // O fallback abaixo continua disponível mesmo quando a abertura é bloqueada.
        }
    }

    if (!caminhoPasta) {
        messagesHandler('{"action":"modal","content":"Não foi possível identificar a pasta dos PDFs.","typemsg":"danger"}');
        return;
    }

    var copiarCaminho = function () {
        try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(caminhoPasta);
                return;
            }

            var $campo = $('<textarea></textarea>')
                .val(caminhoPasta)
                .css({ position: 'fixed', left: '-9999px', top: '0' })
                .appendTo('body');
            $campo[0].select();
            document.execCommand('copy');
            $campo.remove();
        } catch (erro) {
            // O caminho continuará visível na mensagem para cópia manual.
        }
    };

    copiarCaminho();

    var caminhoSeguro = $('<div></div>').text(caminhoPasta).html();
    BootstrapDialog.alert({
        cssClass: 'sm-dialog',
        title: 'Pasta dos PDFs',
        type: BootstrapDialog.TYPE_INFO,
        message: '<p>O Chrome bloqueia a abertura automática de pastas do Windows nesta página.</p>' +
            '<p>O caminho foi copiado. Abra o Explorador de Arquivos, pressione <strong>Ctrl + L</strong> e cole:</p>' +
            '<p><code style="display:block;word-break:break-all;text-align:left;">' + caminhoSeguro + '</code></p>'
    });
});

    
function carregarEventosDashboard(dataIni, dataFim, seletor, callback) {
    $(seletor).load(GLOBAL_URL + 'GestaoAgenda/getEventosDashboard/' + dataIni + '/' + dataFim,
        function (response, status) {
            $(this).find('.dashboard-eventos-cards').each(function () {
                organizarColunasCardsDashboard($(this));
            });
            if (typeof callback === 'function') callback.call(this, response, status);
        }
    );
}

function quantidadeColunasCardsDashboard() {
    if (window.innerWidth >= 992) return 4;
    if (window.innerWidth >= 768) return 2;
    return 1;
}

function organizarColunasCardsDashboard($linha) {
    if (!$linha || !$linha.length) return;

    var $itens = $linha.children('[class*="col-"]');
    $linha.children('.dashboard-eventos-coluna').children().each(function () {
        $itens = $itens.add(this);
    });

    if (!$itens.length) return;

    $linha.children().detach();

    var quantidade = Math.min(quantidadeColunasCardsDashboard(), $itens.length);
    var $colunas = $();
    for (var i = 0; i < quantidade; i++) {
        var $coluna = $('<div class="dashboard-eventos-coluna"></div>');
        $linha.append($coluna);
        $colunas = $colunas.add($coluna);
    }

    $itens.each(function (indice) {
        $colunas.eq(indice % quantidade).append(this);
    });
}

function inserirColunaCardDashboard($linha, $item) {
    var $colunas = $linha.children('.dashboard-eventos-coluna');
    if (!$colunas.length) {
        // Só reorganiza quando a linha ainda não possui colunas. Depois que os
        // cards foram distribuídos, novos cards entram na menor coluna sem
        // reconstruir a linha e sem remover temporariamente os existentes.
        organizarColunasCardsDashboard($linha);
        $colunas = $linha.children('.dashboard-eventos-coluna');
        if (!$colunas.length) {
            $linha.append($('<div class="dashboard-eventos-coluna"></div>'));
            $colunas = $linha.children('.dashboard-eventos-coluna');
        }
    }

    var $destino = $colunas.first();
    $colunas.each(function () {
        if ($(this).children().length < $destino.children().length) {
            $destino = $(this);
        }
    });
    $destino.append($item);
}

function atualizarProfissionaisAvisosDashboard() {
    $('#profissionais-avisos-agenda').empty().hide();
}

function atualizarContagemConteudoCardsDashboard() {
    $('.dashboard-evento-card').each(function () {
        var $card = $(this);
        var totalOcorrencias = parseInt($card.attr('data-total-ocorrencias'), 10) || 0;
        var totalObservacoes = $card.find('.dashboard-observacao-agenda').length;
        var cardSoObservacao = $card.hasClass('dashboard-evento-card-observacao-only');
        var totalAdicionais = Math.max(0, totalOcorrencias - (cardSoObservacao ? 0 : 1)) +
            Math.max(0, totalObservacoes - (cardSoObservacao ? 1 : 0));
        var $cabecalho = $card.find('.panel-heading').first();
        var $badge = $cabecalho.find('.dashboard-evento-card-mais');

        if (totalAdicionais > 0) {
            if (!$badge.length) {
                $badge = $('<span class="badge dashboard-evento-card-mais"></span>');
                $badge.insertBefore($cabecalho.find('.dashboard-evento-expandir-icon').first());
            }

            $badge.text('+' + totalAdicionais)
                .attr('title', totalAdicionais + ' itens além da prévia. Passe o mouse para expandir.');
        } else {
            $badge.remove();
        }
    });
}

function obterLinhaCardsObservacoesDashboard($container) {
    var $linha = $('#container-eventos-hoje .dashboard-eventos-cards').first();
    if (!$linha.length) {
        $linha = $('#container-eventos-proxima-semana .dashboard-eventos-cards').first();
    }

    if (!$linha.length) {
        $linha = $container.find('.dashboard-observacoes-cards').first();
        if (!$linha.length) {
            $linha = $('<div class="row dashboard-eventos-cards dashboard-observacoes-cards" style="margin-right:5px; margin-left:-5px;"></div>');
            $container.append($linha);
        }
    }

    return $linha;
}

function criarCardObservacaoSemOcorrencia(profissional, idServidor, idEspec, $observacao, $container) {
    var $linha = obterLinhaCardsObservacoesDashboard($container);
    var $cardColuna = $('.dashboard-evento-card-observacao-only').filter(function () {
        var $cardExistente = $(this);
        if (idServidor !== null && idEspec !== null) {
            return String($cardExistente.attr('data-id-servidor')) === String(idServidor) &&
                String($cardExistente.attr('data-id-espec')) === String(idEspec);
        }
        return $cardExistente.attr('data-profissional-especialidade') === profissional;
    }).closest('.dashboard-observacao-coluna').first();
    if ($cardColuna.length) {
        if (!$cardColuna.closest('.dashboard-eventos-cards').is($linha)) {
            inserirColunaCardDashboard($linha, $cardColuna);
        }
        return $cardColuna.find('.dashboard-evento-card').first();
    }

    var $coluna = $('<div class="col-sm-6 col-md-4 dashboard-observacao-coluna"></div>');
    var $card = $('<div class="panel panel-default dashboard-evento-card dashboard-evento-card-observacao-only" data-total-ocorrencias="0"></div>')
        .attr('data-profissional-especialidade', profissional)
        .css('border', '1px solid #ccc');
    if (idServidor !== null && idEspec !== null) {
        $card.attr('data-id-servidor', idServidor).attr('data-id-espec', idEspec);
    }
    var $cabecalho = $('<div class="panel-heading"></div>')
        .css({padding: '8px 12px', color: '#337ab7', fontWeight: 'bold'});
    var $titulo = $('<span style="font-size:11px;"></span>').text(profissional);
    var $previa = $('<div class="dashboard-evento-card-preview"><span class="label label-warning">Observação</span></div>');
    var $icone = $('<span class="glyphicon glyphicon-chevron-down dashboard-evento-expandir-icon" aria-hidden="true" title="Passe o mouse para expandir"></span>');
    var $corpo = $('<div class="panel-body" style="padding:12px; line-height:1.25; max-height:420px; overflow-y:auto;"></div>');
    var $tituloObservacoes = $('<div class="small text-dark dashboard-observacoes-titulo" style="margin-bottom:6px;"><span class="glyphicon glyphicon-comment"></span> Observações</div>');

    $cabecalho.append($titulo, $previa, $icone);
    $corpo.append($tituloObservacoes);
    $card.append($cabecalho, $corpo);
    $coluna.append($card);
    inserirColunaCardDashboard($linha, $coluna);
    return $card;
}

function integrarObservacoesNosCardsDashboard() {
    var $observacoes = $('#container-observacoes-agenda .dashboard-observacao-agenda, #observacoes-agenda-topo .dashboard-observacao-agenda, .dashboard-evento-card .dashboard-observacao-agenda');
    var $topo = $('#observacoes-agenda-topo');

    if (!$observacoes.length) {
        $('.dashboard-observacoes-titulo').remove();
        $topo.empty().hide();
        $('#card-observacoes-agenda').hide();
        return;
    }

    $observacoes.each(function () {
        var $observacao = $(this);
        var profissional = $observacao.attr('data-profissional-especialidade');
        var idServidor = $observacao.attr('data-id-servidor');
        var idEspec = $observacao.attr('data-id-espec');
        var possuiIds = idServidor !== undefined && idEspec !== undefined;
        var $card = $('.dashboard-evento-card[data-profissional-especialidade]').not('.dashboard-evento-card-observacao-only').filter(function () {
            var $candidato = $(this);
            if (possuiIds && $candidato.attr('data-id-servidor') !== undefined && $candidato.attr('data-id-espec') !== undefined) {
                return String($candidato.attr('data-id-servidor')) === String(idServidor) &&
                    String($candidato.attr('data-id-espec')) === String(idEspec);
            }
            return $candidato.attr('data-profissional-especialidade') === profissional;
        }).first();

        if (!$card.length) {
            $card = criarCardObservacaoSemOcorrencia(
                profissional,
                possuiIds ? idServidor : null,
                possuiIds ? idEspec : null,
                $observacao,
                $topo
            );
        }

        var $panelBody = $card.find('.panel-body').first();
        var $tituloObservacoes = $panelBody.find('.dashboard-observacoes-titulo').first();
        if (!$tituloObservacoes.length) {
            $tituloObservacoes = $('<div class="small text-dark dashboard-observacoes-titulo" style="margin-bottom:6px;"><span class="glyphicon glyphicon-comment"></span> Observações</div>');
            $tituloObservacoes.prependTo($panelBody);
        }
        $observacao.insertAfter($tituloObservacoes);
    });

    $('.dashboard-evento-card-observacao-only').each(function () {
        if (!$(this).find('.dashboard-observacao-agenda').length) {
            $(this).closest('.dashboard-observacao-coluna').remove();
        }
    });
    $('.dashboard-observacoes-cards').each(function () {
        if (!$(this).find('.dashboard-evento-card').length) $(this).remove();
    });

    $topo.toggle($topo.find('.dashboard-evento-card-observacao-only').length > 0);
    $('#card-observacoes-agenda').hide();
    atualizarContagemConteudoCardsDashboard();
}

function carregarAlertasOcorrencias() {
    var $container = $('#alertas-ocorrencias-hoje');
    if (!$container.length) return;

    GLOBAL_URL = GLOBAL_URL || $('#URL').val();
    $.getJSON(GLOBAL_URL + 'GestaoAgenda/getAlertasOcorrencias')
        .done(function (eventos) {
            var dispensados = {};
            try {
                dispensados = JSON.parse(localStorage.getItem('ame-alertas-ocorrencias-dispensados') || '{}');
            } catch (e) {
                dispensados = {};
            }

            var visiveis = $.grep(eventos || [], function (evento) {
                return !dispensados[String(evento.id) + '-' + evento.data_evento];
            });

            if (!visiveis.length) {
                $container.empty().hide();
                return;
            }

            var html = '<div class="panel panel-danger" style="margin:0; border-color:#c9302c; box-shadow:0 2px 10px rgba(0,0,0,.2);">' +
                '<div class="panel-heading" style="font-weight:bold; padding:9px 12px;">' +
                '<span class="glyphicon glyphicon-bell"></span> Mensagem' +
                '<button type="button" class="close btn-fechar-alertas-ocorrencias" aria-label="Fechar alerta" style="font-size:18px;">&times;</button>' +
                '</div><div class="panel-body" style="padding:8px 10px;">';

            $.each(visiveis, function (i, evento) {
                var dataOcorrencia = String(evento.data_evento).split('-');
                var dataBr = dataOcorrencia.length === 3
                    ? dataOcorrencia[2] + '/' + dataOcorrencia[1] + '/' + dataOcorrencia[0]
                    : evento.data_evento;
                var amanha = evento.data_evento > formatarDataDashboard(new Date());
                var medico = evento.nome_servidor || 'Sem profissional fixo';
                var tiposOcorrencia = {
                    AUSENCIA: 'Ausência',
                    FOLGA: 'Folga',
                    REAGENDAMENTO: 'Reagendamento',
                    FERIAS: 'Férias',
                    LICENCA: 'Licença',
                    OUTRO: 'Outro'
                };
                var tipo = tiposOcorrencia[evento.tipo] || String(evento.tipo || '').replace(/_/g, ' ');

                html += '<div class="alerta-ocorrencia-item" data-id="' + Number(evento.id) + '" data-data="' + $('<div>').text(evento.data_evento).html() + '" style="padding:8px 22px 8px 9px; margin-bottom:7px; position:relative; border-left:4px solid ' + (amanha ? '#f0ad4e' : '#d9534f') + '; background:#f9f9f9;">' +
                    '<button type="button" class="close btn-dispensar-alerta-ocorrencia" title="Dispensar esta ocorrência" aria-label="Dispensar" style="position:absolute; top:4px; right:6px; font-size:16px;">&times;</button>' +
                    '<div style="font-weight:bold; color:' + (amanha ? '#8a6d3b' : '#a94442') + ';">' + (amanha ? 'Amanhã' : 'Hoje') + ' — ' + dataBr + '</div>' +
                    '<div style="font-weight:bold; margin-top:3px;">' + $('<div>').text(medico + ' - ' + evento.especialidade).html() + '</div>' +
                    '<div><span class="label label-danger">' + $('<div>').text(tipo).html() + '</span> &gt; ' + $('<div>').text(evento.descricao || '').html() + '</div>' +
                    '</div>';
            });

            html += '</div></div>';
            $container.html(html).show();
        })
        .fail(function () {
            // Falha silenciosa: o alerta não deve bloquear o uso do sistema.
        });
}

function formatarDataDashboard(data) {
    return data.getFullYear() + '-' +
        String(data.getMonth() + 1).padStart(2, '0') + '-' +
        String(data.getDate()).padStart(2, '0');
}

function formatarDataBrDashboard(data) {
    return String(data.getDate()).padStart(2, '0') + '/' +
        String(data.getMonth() + 1).padStart(2, '0');
}

function carregarPdfsOci() {
    var tentativas = 0;

    function tentarCarregar() {
        var $container = $('#container-pdfs-oci');
        var $historico = $('#container-historico-pdfs-oci');
        var medico = $('#inp-medico').val();

        if ($container.length) {
            inicializarProcedimentoOci();

            function atualizarBadge() {
                $('#badge-pdfs-oci').text($container.find('.pdf-oci-item').length);
            }

            // O conteúdo inicial pode já ter vindo renderizado pelo PHP.
            atualizarBadge();

            if (medico) {
                $container.load(GLOBAL_URL + 'OCI/loadPdfs/' + encodeURIComponent(medico), function () {
                    atualizarBadge();
                });
            }

            if ($historico.length && medico) {
                $historico.load(GLOBAL_URL + 'OCI/loadPdfsAssinados/' + encodeURIComponent(medico));
            }
            return;
        }

        if (tentativas < 20) {
            tentativas++;
            setTimeout(tentarCarregar, 250);
        }
    }

    tentarCarregar();
}

function inicializarProcedimentoOci() {
    var $select = $('#slct-oci-proced');

    if (!$select.length || $select.data('oci-inicializado')) {
        return;
    }

    $select.data('oci-inicializado', true);
    carregarCamposProcedimentoOci($select);
}

function carregarCamposProcedimentoOci($procedimento) {
    var idOCI = $procedimento.val();
    var $cids = $('#slct-oci-cid, #slct-oci-cid-sec');
    var consulta = $procedimento.data('consulta-cids');
    if (consulta) consulta.abort();

    $cids.empty().append(new Option(idOCI ? 'Carregando CIDs...' : '--------------', ''));

    var permiteSecundarios = idOCI === '5';
    $('#slct-oci-proced-sec, #inp-qtd-proced-sec').prop('disabled', !permiteSecundarios);
    var $adicionar = $('#btn-add-proced-sec');
    $adicionar.prop('disabled', !permiteSecundarios || !!$adicionar.data('salvando'));
    $('#slct-oci-proced-sec').empty().append(new Option('--------------', ''));

    if (!idOCI) return;

    $procedimento.data('consulta-cids', $.getJSON(GLOBAL_URL + 'OCI/getCID/' + idOCI)
        .done(function (cids) {
            var options = [new Option(cids.length ? '--------------' : 'Nenhum CID disponível', '')];
            cids.forEach(function (cid) {
                options.push(new Option(cid.descricao, cid.id));
            });
            $cids.empty().append(options);
        })
        .fail(function (xhr, status) {
            if (status !== 'abort') {
                $cids.empty().append(new Option('Não foi possível carregar os CIDs', ''));
            }
        }));

    if (permiteSecundarios) {
        populateSelect(GLOBAL_URL + 'OCI/getProcedSec/' + idOCI, 'slct-oci-proced-sec', 'descricao');
    }
}

function idadeNaDataOci(dataNascimento, dataReferencia) {
    var nascimentoPartes = String(dataNascimento || '').split('/');
    var referenciaPartes = String(dataReferencia || '').split('/');

    if (nascimentoPartes.length !== 3 || referenciaPartes.length !== 3) {
        return null;
    }

    var nascimento = new Date(
        parseInt(nascimentoPartes[2], 10),
        parseInt(nascimentoPartes[1], 10) - 1,
        parseInt(nascimentoPartes[0], 10)
    );
    var referencia = new Date(
        parseInt(referenciaPartes[2], 10),
        parseInt(referenciaPartes[1], 10) - 1,
        parseInt(referenciaPartes[0], 10)
    );

    if (isNaN(nascimento.getTime()) || isNaN(referencia.getTime()) || referencia < nascimento) {
        return null;
    }

    var idade = referencia.getFullYear() - nascimento.getFullYear();
    var aniversarioAindaNaoCompleto =
        referencia.getMonth() < nascimento.getMonth() ||
        (referencia.getMonth() === nascimento.getMonth() && referencia.getDate() < nascimento.getDate());

    if (aniversarioAindaNaoCompleto) {
        idade--;
    }

    return idade;
}

function codigoOciSelecionada() {
    var texto = $('#slct-oci-proced option:selected').text() || '';
    return texto.replace(/\D/g, '').substring(0, 10);
}

$(document).on('click', '#btn-menu-oci', function () {
    setTimeout(carregarPdfsOci, 50);
});

// As abas da tela de OCI são carregadas por AJAX. Por isso o evento precisa
// ficar delegado no document para continuar funcionando após a troca do menu.
$(document).on('click', '#tabs-oci a[data-toggle="tab"]', function (e) {
    e.preventDefault();

    var $link = $(this);
    var alvo = $link.attr('href');
    var $tabs = $link.closest('#tabs-oci');
    var $conteudo = $tabs.next('.tab-content');

    if (!alvo || !$conteudo.length || !$(alvo).length) return;

    $link.closest('li').addClass('active').siblings('li').removeClass('active');
    $conteudo.children('.tab-pane').removeClass('active in');
    $(alvo).addClass('active in');
});

function atualizarBotoesExclusaoPdfs($container) {
    var quantidadeSelecionada = $container.find('.check-pdf-oci:checked').length;
    var todosMarcados = $container.find('.check-pdf-oci').length > 0 &&
        quantidadeSelecionada === $container.find('.check-pdf-oci').length;

    $container.find('.btn-baixar-lote-serpro, .btn-imprimir-pdfs-selecionados, .btn-excluir-pdfs-selecionados, .btn-enviar-pdfs-assinados').prop('disabled', quantidadeSelecionada === 0);
    $container.find('.check-selecionar-todos-pdfs').prop('checked', todosMarcados);
}

function removerPdfExcluidoDaTela($item, $container) {
    var $grupo = $item.closest('.pdfs-oci-grupo');
    $item.remove();

    var quantidade = $grupo.find('.pdf-oci-item').length;
    if (quantidade === 0) {
        $grupo.remove();
    } else {
        $grupo.find('.badge').text(quantidade);
    }

    var total = $container.find('.pdf-oci-item').length;
    $('#badge-pdfs-oci').text(total);
    atualizarBotoesExclusaoPdfs($container);

    if (total === 0) {
        $container.find('.check-selecionar-todos-pdfs').prop('checked', false);
        $container.fadeOut(150, function () {
            $(this).remove();
        });
    }
}

function localizarItemPdf($container, nome, pasta) {
    var encontrado = $();
    var pastaNormalizada = String(pasta || '').replace(/\\/g, '/').replace(/^\/+|\/+$/g, '');

    $container.find('.pdf-oci-item').each(function () {
        var $item = $(this);
        var $botao = $item.find('.btn-assinar-serpro');
        var nomeItem = $botao.attr('data-pdf-name') || '';
        var pastaItem = ($botao.attr('data-pdf-pasta') || '').replace(/\\/g, '/').replace(/^\/+|\/+$/g, '');

        if (nomeItem === nome && pastaItem === pastaNormalizada) {
            encontrado = $item;
            return false;
        }
    });

    return encontrado;
}

function obterPdfsMarcadosParaExclusao($container) {
    var pdfs = [];

    $container.find('.check-pdf-oci:checked').each(function () {
        var $item = $(this).closest('.pdf-oci-item');
        var $botao = $item.find('.btn-assinar-serpro');

        if ($botao.length) {
            pdfs.push({
                nome: $botao.attr('data-pdf-name') || '',
                pasta: $botao.attr('data-pdf-pasta') || ''
            });
        }
    });

    return pdfs;
}

$(document).on('click', '.btn-excluir-pdf-oci', function (e) {
    e.preventDefault();

    var $botao = $(this);
    var $item = $botao.closest('.pdf-oci-item');
    var $container = $item.closest('.dashboard-pdf-alert');
    var nome = $botao.attr('data-pdf-name') || '';
    var pasta = $botao.attr('data-pdf-pasta') || '';

    if (!nome) {
        return;
    }

    BootstrapDialog.confirm({
        cssClass: 'sm-dialog',
        type: BootstrapDialog.TYPE_DANGER,
        title: 'Excluir PDF',
        message: 'Deseja excluir este PDF pendente?',
        draggable: true,
        btnCancelLabel: 'Não',
        btnOKLabel: 'Sim',
        btnOKClass: 'btn-danger',
        autodestroy: true,
        callback: function (confirmado) {
            if (!confirmado) {
                return;
            }

            $botao.prop('disabled', true);

            $.ajax({
                url: (window.GLOBAL_URL || $('#URL').val() || '') + 'OCI/excluirPdfGerado',
                type: 'POST',
                dataType: 'json',
                data: {nome: nome, pasta: pasta}
            }).done(function (resposta) {
                if (!resposta || resposta.erro) {
                    BootstrapDialog.alert({
                        cssClass: 'sm-dialog',
                        type: BootstrapDialog.TYPE_DANGER,
                        title: 'Exclusão não realizada',
                        message: (resposta && resposta.mensagem) || 'Não foi possível excluir o PDF.'
                    });
                    $botao.prop('disabled', false);
                    return;
                }

                removerPdfExcluidoDaTela($item, $container);
            }).fail(function (xhr) {
                var resposta = {};
                try {
                    resposta = JSON.parse(xhr.responseText || '{}');
                } catch (ex) {
                    resposta = {};
                }
                BootstrapDialog.alert({
                    cssClass: 'sm-dialog',
                    type: BootstrapDialog.TYPE_DANGER,
                    title: 'Erro ao excluir',
                    message: resposta.mensagem || 'Falha de comunicação ao excluir o PDF.'
                });
                $botao.prop('disabled', false);
            });
        }
    });
});

$(document).on('click', '.btn-excluir-pdfs-selecionados', function (e) {
    e.preventDefault();

    var $botao = $(this);
    var $container = $botao.closest('.dashboard-pdf-alert');
    var pdfs = obterPdfsMarcadosParaExclusao($container);

    if (!pdfs.length) {
        return;
    }

    BootstrapDialog.confirm({
        cssClass: 'sm-dialog',
        type: BootstrapDialog.TYPE_DANGER,
        title: 'Excluir PDFs selecionados',
        message: 'Deseja excluir os ' + pdfs.length + ' PDF(s) selecionado(s)?',
        draggable: true,
        btnCancelLabel: 'Não',
        btnOKLabel: 'Sim',
        btnOKClass: 'btn-danger',
        autodestroy: true,
        callback: function (confirmado) {
            if (!confirmado) {
                return;
            }

            $botao.prop('disabled', true).text('Excluindo...');

            $.ajax({
                url: (window.GLOBAL_URL || $('#URL').val() || '') + 'OCI/excluirPdfsSelecionados',
                type: 'POST',
                dataType: 'json',
                data: {pdfs: JSON.stringify(pdfs)}
            }).done(function (resposta) {
                $.each((resposta && resposta.removidos) || [], function (_, pdf) {
                    var $item = localizarItemPdf($container, pdf.nome || '', pdf.pasta || '');
                    if ($item.length) {
                        removerPdfExcluidoDaTela($item, $container);
                    }
                });

                var falhou = resposta && resposta.falhas && resposta.falhas.length;
                BootstrapDialog.alert({
                    cssClass: 'sm-dialog',
                    type: falhou ? BootstrapDialog.TYPE_WARNING : BootstrapDialog.TYPE_SUCCESS,
                    title: falhou ? 'Exclusão parcial' : 'Exclusão concluída',
                    message: (resposta && resposta.mensagem) || 'PDFs excluídos com sucesso.'
                });

                $botao.prop('disabled', false).html('<span class="glyphicon glyphicon-trash"></span> Excluir selecionados');
                atualizarBotoesExclusaoPdfs($container);
            }).fail(function (xhr) {
                var resposta = {};
                try {
                    resposta = JSON.parse(xhr.responseText || '{}');
                } catch (ex) {
                    resposta = {};
                }

                BootstrapDialog.alert({
                    cssClass: 'sm-dialog',
                    type: BootstrapDialog.TYPE_DANGER,
                    title: 'Exclusão não realizada',
                    message: resposta.mensagem || 'Falha de comunicação ao excluir os PDFs.'
                });
                $botao.html('<span class="glyphicon glyphicon-trash"></span> Excluir selecionados');
                atualizarBotoesExclusaoPdfs($container);
            });
        }
    });
});

$(function () {
    GLOBAL_URL = GLOBAL_URL || $('#URL').val();
    if ($('#alertas-ocorrencias-hoje').length) {
        carregarAlertasOcorrencias();
        window.setInterval(carregarAlertasOcorrencias, 60000);
    }
    $.getJSON(GLOBAL_URL + 'GestaoAgenda/getDatasComEventos/' + new Date().getFullYear(), function (datas) {
        var datasComEvento = {};
        $.each(datas, function (i, data) {
            datasComEvento[data] = true;
        });
        var $calendario = $('#inp-data-dashboard');
        if ($calendario.data('datepicker')) $calendario.datepicker('destroy');
        $calendario.datepicker({
            format: 'dd/mm/yyyy',
            language: 'pt-BR',
            autoclose: true,
            todayHighlight: true,
            beforeShowDay: function (data) {
                var chave = data.getFullYear() + '-' +
                    String(data.getMonth() + 1).padStart(2, '0') + '-' +
                    String(data.getDate()).padStart(2, '0');
                return datasComEvento[chave]
                    ? { enabled: true, classes: 'dia-com-evento', tooltip: 'Há evento nesta data' }
                    : { enabled: true };
            }
        });
    });
    var mesesDashboard = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
    var anoDashboard = new Date().getFullYear();
    $.each(mesesDashboard, function (i, nome) {
        $('#slct-mes-dashboard').append($('<option>', {
            value: anoDashboard + '-' + String(i + 1).padStart(2, '0') + '-01',
            text: nome
        }));
    });
    $('#slct-mes-dashboard').val(anoDashboard + '-' + String(new Date().getMonth() + 1).padStart(2, '0') + '-01');
    $('#container-observacoes-agenda').load(
        GLOBAL_URL + 'GestaoAgenda/getObservacoesDashboard',
        function () {
            integrarObservacoesNosCardsDashboard();
            atualizarProfissionaisAvisosDashboard();
        }
    );
    $(document).on('click', '.btn-dispensar-alerta-ocorrencia', function () {
        var $item = $(this).closest('.alerta-ocorrencia-item');
        var chave = String($item.data('id')) + '-' + $item.attr('data-data');
        var dispensados = {};

        try {
            dispensados = JSON.parse(localStorage.getItem('ame-alertas-ocorrencias-dispensados') || '{}');
            dispensados[chave] = true;
            localStorage.setItem('ame-alertas-ocorrencias-dispensados', JSON.stringify(dispensados));
        } catch (e) {
            // Mantém a dispensa visual mesmo se o armazenamento local estiver indisponível.
        }

        $item.slideUp(150, function () {
            $(this).remove();
            if (!$('#alertas-ocorrencias-hoje .alerta-ocorrencia-item').length) {
                $('#alertas-ocorrencias-hoje').fadeOut(150, function () { $(this).empty(); });
            }
        });
    });
    $(document).on('click', '.btn-fechar-alertas-ocorrencias', function () {
        $('#alertas-ocorrencias-hoje .btn-dispensar-alerta-ocorrencia').each(function () {
            $(this).trigger('click');
        });
    });
    $(document).on('change', '#slct-periodo-dashboard', function () {
        var porMes = $(this).val() === 'mes';
        $('#inp-data-dashboard').toggle(!porMes);
        $('#slct-mes-dashboard').toggle(porMes);
    });
    $(document).on('click', '#btn-toggle-filtro-dashboard', function () {
        $('#filtro-dashboard').slideToggle(150);
    });
    $(document).on('change', '.toggle-dashboard-evento', function () {
        var $checkbox = $(this);
        $.post(
            GLOBAL_URL + 'GestaoAgenda/updateEventoDashboard/' + $checkbox.data('id'),
            {show_dashboard: $checkbox.prop('checked') ? 1 : 0},
            function (res) {
                if (!res || !res.success) $checkbox.prop('checked', !$checkbox.prop('checked'));
            },
            'json'
        ).fail(function () {
            $checkbox.prop('checked', !$checkbox.prop('checked'));
        });
    });
    $(document).on('change', '.toggle-dashboard-mensal', function () {
        var $checkbox = $(this);
        var marcado = $checkbox.prop('checked');

        $.post(
            GLOBAL_URL + 'GestaoAgenda/updateMensalDashboard/' + $checkbox.data('id'),
            {show_dashboard: marcado ? 1 : 0},
            function (res) {
                if (!res || !res.success) {
                    $checkbox.prop('checked', !marcado);
                }
            },
            'json'
        ).fail(function () {
            $checkbox.prop('checked', !marcado);
            BootstrapDialog.alert({
                cssClass: 'sm-dialog',
                type: BootstrapDialog.TYPE_DANGER,
                title: 'Não foi possível salvar',
                message: 'Não foi possível atualizar a exibição da observação no dashboard.'
            });
        });
    });
    $(document).on('click', '.btn-excluir-mensal', function () {
        var $botao = $(this);
        var id = $botao.data('id');

        BootstrapDialog.confirm({
            cssClass: 'sm-dialog',
            type: BootstrapDialog.TYPE_DANGER,
            title: 'Excluir registro mensal',
            message: 'Deseja excluir este registro mensal e todos os eventos vinculados a ele?',
            draggable: true,
            btnCancelLabel: 'Não',
            btnOKLabel: 'Sim, excluir',
            btnOKClass: 'btn-danger',
            autodestroy: true,
            callback: function (confirmado) {
                if (!confirmado) return;

                $botao.prop('disabled', true);
                $.ajax({
                    url: GLOBAL_URL + 'GestaoAgenda/deleteMensal/' + id,
                    type: 'POST',
                    dataType: 'json'
                }).done(function (res) {
                    if (!res || !res.success) {
                        $botao.prop('disabled', false);
                        BootstrapDialog.alert({
                            cssClass: 'sm-dialog',
                            type: BootstrapDialog.TYPE_DANGER,
                            title: 'Exclusão não realizada',
                            message: (res && res.mensagem) || 'Não foi possível excluir o registro mensal.'
                        });
                        return;
                    }

                    buscarHistoricoAgenda();
                }).fail(function () {
                    $botao.prop('disabled', false);
                    BootstrapDialog.alert({
                        cssClass: 'sm-dialog',
                        type: BootstrapDialog.TYPE_DANGER,
                        title: 'Exclusão não realizada',
                        message: 'Ocorreu um erro ao excluir o registro mensal.'
                    });
                });
            }
        });
    });
    $(document).on('click', '.btn-excluir-evento', function () {
        var $botao = $(this);
        var id = parseInt($botao.attr('data-id'), 10);
        var origem = $botao.attr('data-origem');
        if (!id) return;

        BootstrapDialog.confirm({
            cssClass: 'sm-dialog',
            type: BootstrapDialog.TYPE_DANGER,
            title: 'Excluir evento',
            message: 'Deseja excluir este evento da agenda?',
            draggable: true,
            btnCancelLabel: 'Não',
            btnOKLabel: 'Sim, excluir',
            btnOKClass: 'btn-danger',
            autodestroy: true,
            callback: function (confirmado) {
                if (!confirmado) return;

                $botao.prop('disabled', true);
                $.ajax({
                    url: GLOBAL_URL + 'GestaoAgenda/deleteEvento/' + id,
                    type: 'GET',
                    dataType: 'json'
                }).done(function (res) {
                    if (!res || !res.success) {
                        $botao.prop('disabled', false);
                        BootstrapDialog.alert({
                            cssClass: 'sm-dialog',
                            type: BootstrapDialog.TYPE_DANGER,
                            title: 'Exclusão não realizada',
                            message: (res && res.mensagem) || 'Não foi possível excluir o evento.'
                        });
                        return;
                    }

                    if (origem === 'todos') {
                        $('[name=container-historico]').stop(true, true).fadeOut(100).load(
                            GLOBAL_URL + 'GestaoAgenda/getTodosEventos',
                            function () { $(this).fadeIn(100); }
                        );
                    } else if (origem === 'mensal') {
                        recarregarMensalGestaoAgenda();
                    } else {
                        modoHistoricoAgenda = 'eventos';
                        buscarHistoricoAgenda();
                    }

                    BootstrapDialog.alert({
                        cssClass: 'sm-dialog',
                        type: BootstrapDialog.TYPE_SUCCESS,
                        title: 'Mensagem',
                        message: res.mensagem || 'Evento removido.'
                    });
                }).fail(function () {
                    $botao.prop('disabled', false);
                    BootstrapDialog.alert({
                        cssClass: 'sm-dialog',
                        type: BootstrapDialog.TYPE_DANGER,
                        title: 'Exclusão não realizada',
                        message: 'Ocorreu um erro ao excluir o evento.'
                    });
                });
            }
        });
    });
    $(document).on('click', '#btn-limpar-dashboard', function () {
        $('#container-eventos-periodo').html(
            '<p class="text-muted" style="padding:15px;">Selecione o período para consultar.</p>'
        );
        $('#filtro-dashboard').slideUp(150);
    });

    var hoje = new Date();
    var hojeTexto = formatarDataDashboard(hoje);
    carregarEventosDashboard(hojeTexto, hojeTexto, '#container-eventos-hoje', function () {
        $('#card-eventos-hoje').toggle($(this).find('.dashboard-eventos-cards').length > 0);
        integrarObservacoesNosCardsDashboard();
        atualizarProfissionaisAvisosDashboard();
    });

    var inicioProximaSemana = new Date(hoje);
    inicioProximaSemana.setDate(hoje.getDate() + 1);
    var fimProximaSemana = new Date(inicioProximaSemana);
    fimProximaSemana.setDate(inicioProximaSemana.getDate() + 6);
    $('#periodo-proximos-dias').text(
        formatarDataBrDashboard(inicioProximaSemana) + ' à ' +
        formatarDataBrDashboard(fimProximaSemana)
    );
    carregarEventosDashboard(
        formatarDataDashboard(inicioProximaSemana),
        formatarDataDashboard(fimProximaSemana),
        '#container-eventos-proxima-semana',
        function () {
            $('#card-eventos-proxima-semana').toggle($(this).find('.dashboard-eventos-cards').length > 0);
            integrarObservacoesNosCardsDashboard();
            atualizarProfissionaisAvisosDashboard();
        }
    );

    $(document).on('click', '#btn-buscar-dashboard', function () {
        var referencia = $('#slct-periodo-dashboard').val() === 'mes'
            ? $('#slct-mes-dashboard').val()
            : validateData($('#inp-data-dashboard').val(), 'BR', 'EN');
        if (!referencia) return;

        var inicio = new Date(referencia + 'T00:00:00');
        var fim = new Date(inicio);
        var periodo = $('#slct-periodo-dashboard').val();

        if (periodo === 'mes') {
            inicio.setDate(1);
            fim = new Date(inicio.getFullYear(), inicio.getMonth() + 1, 0);
        }

        carregarEventosDashboard(
            formatarDataDashboard(inicio),
            formatarDataDashboard(fim),
            '#container-eventos-periodo'
        );
    });
});

function ajax(url) {
    return $.ajax({type: 'GET', url: GLOBAL_URL + url, dataType: 'json'});
}

function post(url, strJSON, callbackMsg = false) {
    var JSONObject = JSON.parse(strJSON);

    $.ajax({
        type: 'POST',
        url: GLOBAL_URL + url,
        data: JSONObject,
        success: function (result) {
            if (callbackMsg)
                messagesHandler(result);
            return true;
        },
    }).done(function () {});
}

function abrirWhats() {

    const numero = "55" + $('#inp-tel').val().replace(/\D/g, '');
    const nome = document.getElementById("inp-nome").value;
    const selectData = document.getElementById("slct-espec-whatsapp");
    const espec = selectData.options[selectData.selectedIndex].text;
    const selectDataProf = document.getElementById("slct-prof-whatsapp");
    const prof = selectDataProf.options[selectDataProf.selectedIndex].text;
    const selectHora = document.getElementById("slct-hora-whatsapp");
    const hora = selectHora.options[selectHora.selectedIndex].text;
    const data = document.getElementById("inp-data-whatsapp").value;

    if (nome.length < 3) {
        alert("Selecione o Paciente");
        return;
    }

    if (numero.length < 12) {
        alert("Telefone inválido.");
        return;
    }

    if (!espec || selectData.selectedIndex === 0) {
        alert("Selecione a especialidade.");
        return;
    }

    if (!data) {
        alert("Selecione a data.");
        return;
    }

    if (!hora || selectHora.selectedIndex === 0) {
        alert("Selecione a hora.");
        return;
    }

    const msg =
            "Olá " + nome + "! Aqui é do AME de Peruibe.\n\n" +
            "Estamos confirmando sua consulta/exame de " + espec + ", DR " + prof + " agendada para:\n" +
            "Data: " + data + "\n" +
            "Hora: " + hora + "\n" +
            "Responda:\n\n" +
            "1 – Confirmo presença\n" +
            "2 – Não poderei comparecer\n\n" +
            "Sua resposta é muito importante para evitar faltas.\n\n" +
            "Obrigado.";

    const link = "https://wa.me/" + numero + "?text=" + encodeURIComponent(msg);
    window.open(link, "_blank");
}
;

$(document).on('click', '#open-whatsapp', function (event) {
    abrirWhats();
});

$(document).on('click', '#btn-gerarAgenda', function (event) {
    event.preventDefault;
    var obj = $(this);
    var url = $(obj).attr('href');
    var params = $(obj).data('params');
    var redirect_url = $(obj).data('redirect-url');
    var redirect_container = $(obj).data('redirect-target');
    var redirect_params = $(obj).data('redirect-params');
    var paramarray = [];
    var item;

    if (
            $('#slct-unidade').val() > 0 &&
            $('#slct-espec').val() > 0 &&
            $('#slct-prof').val() > 0
            ) {
        optional = getCellValuefromTableRow('tbl-datas', '.td-data');
        if (optional === false) {
            return;
        }
    } else {
        callModal(
                null,
                'advice-dialog',
                'Atenção',
                5,
                0,
                'Selecione uma <strong>UNIDADE</strong>, uma <strong>ESPECIALIDADE</strong> e um <strong>PROFISSIONAL </strong>',
                '',
                false,
                ''
                );
        return;
    }

    if (optional !== null) {
        $.each(optional, function (i, value) {
            if (validateData(value, 'BR', 'EN')) {
                item = "'" + validateData(value, 'BR', 'EN') + "'";
            } else {
                item = "'" + value + "'";
            }
            paramarray.push(item);
        });

        optionalParams = '/' + paramarray.join('/');
    } else {
        optionalParams = '';
    }

    ajax(
            url + '/' + eachParams(params) + optionalParams,
            true,
            false,
            redirect_container,
            redirect_url,
            redirect_params
            );
    $('#tbl-datas tr').remove();
});

$(document).on('click', '#btn-salvarPerda', function (event) {
    event.preventDefault;
    var obj = $(this);
    var url = $(obj).attr('href');
    var params = $(obj).data('params');
    var redirect_url = $(obj).data('redirect-url');
    var redirect_container = $(obj).data('redirect-target');
    var redirect_params = $(obj).data('redirect-params');
    var paramarray = [];
    var item;

    if (
            $('#slct-unidade').val() > 0 &&
            $('#slct-espec').val() > 0 &&
            $('#slct-prof').val() > 0
            ) {
        optional = getCellValuefromTableRow('tbl-datas', '.td-data');
        if (optional === false) {
            return;
        }
    } else {
        callModal(
                null,
                'advice-dialog',
                'Atenção',
                5,
                0,
                'Selecione uma <strong>UNIDADE</strong>, uma <strong>ESPECIALIDADE</strong> e um <strong>PROFISSIONAL </strong>',
                '',
                false,
                ''
                );
        return;
    }

    if (optional !== null) {
        $.each(optional, function (i, value) {
            if (validateData(value, 'BR', 'EN')) {
                item = "'" + validateData(value, 'BR', 'EN') + "'";
            } else {
                item = "'" + value + "'";
            }
            paramarray.push(item);
        });

        optionalParams = '/' + paramarray.join('/');
    } else {
        optionalParams = '';
    }

    ajax(
            url + '/' + eachParams(params) + optionalParams,
            true,
            false,
            redirect_container,
            redirect_url,
            redirect_params
            );
    $('#tbl-datas tr').remove();
});

$('.calendar').on('changeDate', function () {
    if ($(this).hasClass('dinamicrows')) {
        var data = $(this).datepicker('getFormattedDate');
        var container = $(this).data('redirect-target');

        var button = $(
                '<td><button id="btn-remHorario" class="btn btn-danger delRow" type="button"><span class="glyphicon glyphicon-trash" aria-hidden="true"></span></button></td><td class="td-data" data-data=' +
                validateData(data, 'BR', 'EN') +
                '>' +
                data +
                '</td>'
                );

        if (data != '') {
            addDinamicRow(container, button);
        }
    }
});

$(document).on('click', '.delRow', function (event) {
    event.preventDefault;
    var obj = $(this);

    $(this).closest('tr').remove();
});

$(document).on('click', '#btn-searchAgendasGeradas', function (event) {
    event.preventDefault;
    msg =
            '{"action":"modal","content":"Selecione a data <b>Inicial</b> e <b>Final</b>","typemsg":"danger"}';
    msg1 =
            '{"action":"modal","content":"Selecione uma <b>Unidade</b>","typemsg":"danger"}';

    if ($('#dt-init').val() == '' || $('#dt-fin').val() == '') {
        messagesHandler(msg);
        return;
    } else {
        if ($('#slct-unidade').val() == '') {
            messagesHandler(msg1);
        }
    }
});

$(document).on('click', '#btn-salvargrid', function (event) {
    event.preventDefault;

    if (
            $('#slct-dias').val() > 0 &&
            $('#slct-espec').val() > 0 &&
            $('#slct-prof').val() > 0 &&
            $('#inp-limite').val() > 0
            ) {
    } else {
        callModal(
                null,
                'advice-dialog',
                'Atenção',
                5,
                0,
                'Selecione uma <strong>ESPECIALIDADE</strong>, um <strong>PROFISSIONAL</strong> o <strong>DIA </strong> e digite o <strong>LIMITE</strong> diário.',
                '',
                false,
                ''
                );
        return;
    }
});

function loadDatas(mes, ano) {
    $('#dias-selecionados').html('');
    $.each(countDaysgetDates(mes, ano), function (index, value) {
        addDinamicRow(
                'dias-selecionados',
                '<td><button id="btn-remData" class="btn btn-danger delRow" type="button"><span class="glyphicon glyphicon-trash" aria-hidden="true"></span></button>&nbsp;</td><td class="td-data" data-data=' +
                validateData(value, 'BR', 'EN') +
                '>' +
                validateData(value, 'EN', 'BR') +
                '</td>'
                );
    });
}

$(document).on('change', '#slct-mes-grd', function (event) {
    event.preventDefault;
    var prof = $('#slct-prof :selected').text();
    var espec = $('#slct-espec :selected').text();
    var mes = $('#slct-mes-grd').val();
    var ano = $('#slct-ano-grd').val();

    if ($(this).val() != '') {
        $('#nomeEspec').html(espec);
        $('#nomeProf').html(prof);

        loadDatas(mes, ano);
    } else {
    }
    $('#div-container-distribuidor-vagas').fadeOut('slow');
});

$(document).on('click', '#btn-restauradias', function (event) {
    event.preventDefault;
    var mes = $('#slct-mes-grd').val();
    var ano = $('#slct-ano-grd').val();

    loadDatas(mes, ano);
});

$(document).on('change', '#slct-prof', function (event) {
    event.preventDefault;

    $('#slct-mes-grd').val('');
    $('#grades-geradas').fadeOut('slow');
});

$(document).on('change', '#slct-mes-grd', function (event) {
    event.preventDefault;
    $('#grades-geradas').fadeIn('slow');
    if ($('#slct-mes-grd').val() !== '') {
        $('#btn-restauradias').fadeIn('slow');
    } else {
        $('#btn-restauradias').fadeOut('slow');
        $('#dias-selecionados').html('');
    }
});

function diasNoMes(mes, ano) {
    var data = new Date(ano, mes, 0);
    return data.getDate();
}

$(document).on('click', '#btn-salvardias', function (event) {
    event.preventDefault;
    var datas = getCellValuefromTableRow('dias-selecionados', '.td-data');

    var days = [];
    var dates = [];

    if (
            $('#slct-espec').val() !== '' &&
            $('#slct-prof').val() !== '' &&
            $('#slct-mes-grd').val() !== ''
            ) {
        for (var i = 0; i < datas.length; i++) {
            var dt = datas[i].split('/');
            var y = dt[2];
            var m = dt[1] - 1;
            var d = dt[0];

            days.push(new Date(y, m, d).getDay());
            var day = new Date(y, m, d).getDate();
            var month = new Date(y, m, d).getMonth();
            var year = new Date(y, m, d).getFullYear();

            fulldate = year + '-' + pad(Number(month + 1), 2) + '-' + pad(day, 2);

            dates.push(fulldate);
        }

        $('#div-container-distribuidor-vagas').fadeIn('slow');
        //console.log(days);
        selectDays(days, dates);
    } else {
        return;
    }
});

function countDaysgetDates(mes, ano) {
    totalseg = 0;
    totalter = 0;
    totalqua = 0;
    totalqui = 0;
    totalsex = 0;
    totalsab = 0;
    totaldom = 0;
    total = 0;

    var ndays = diasNoMes(parseInt(mes) + 1, ano);
    var days = [];
    var dates = [];

    for (var i = 0; i < ndays; i++) {
        days.push(new Date(ano, mes, i + 1).getDay());
        var day = new Date(ano, mes, i + 1).getDate();
        var month = new Date(ano, Number(mes), i + 1).getMonth();
        var year = new Date(ano, mes, i + 1).getFullYear();

        fulldate = year + '-' + pad(Number(month + 1), 2) + '-' + pad(day, 2);

        dates.push(fulldate);
    }

    //console.log(days);
    return dates;
}

function selectDays(days, selecteddays) {
    nseg = 0;
    nter = 0;
    nqua = 0;
    nqui = 0;
    nsex = 0;
    nsab = 0;
    ndom = 0;
    datesseg = [];
    datester = [];
    datesqua = [];
    datesqui = [];
    datessex = [];
    datessab = [];
    datesdom = [];

    for (var i = 0; i < days.length; i++) {
        if (days[i] == 1) {
            nseg++;
            datesseg.push(selecteddays[i]);
        }
        if (days[i] == 2) {
            nter++;
            datester.push(selecteddays[i]);
        }
        if (days[i] == 3) {
            nqua++;
            datesqua.push(selecteddays[i]);
        }
        if (days[i] == 4) {
            nqui++;
            datesqui.push(selecteddays[i]);
        }
        if (days[i] == 5) {
            nsex++;
            datessex.push(selecteddays[i]);
        }
        if (days[i] == 6) {
            nsab++;
            datessab.push(selecteddays[i]);
        }
        if (days[i] == 0) {
            ndom++;
            datesdom.push(selecteddays[i]);
        }
    }
    //console.log(datesseg,datester,datesqua,datesqui,datessex);
}

function nvagas(limite, cls, idUnidade, uniqueid, ano) {
    var nday = 0;
    var mes = $('#slct-mes-grd').val();

    countDaysgetDates(mes, ano);

    $('.' + cls).each(function () {
        nday = nday + Number($(this).val());

        if (nday > limite) {
            $('#' + cls).addClass('text-danger');
            //callModal(null,'advice-dialog','Atenção',5,0,'Limite de vagas diário <b>('+limite+')</b> alcançado!','',false,'');
        } else if (nday == limite) {
            $('#' + cls)
                    .removeClass('text-danger')
                    .addClass('text-success')
                    .css('font-weight', 'normal');
        } else {
            $('#' + cls)
                    .removeClass('text-danger text-success')
                    .addClass('text-primary')
                    .css('font-weight', 'normal');
        }
        $('#' + cls).html(nday);
        $('#limite' + cls).html('<span class="text-success">' + limite + '</span>');
    });

    $('#vagas[data-uniqueid]').each(function () {
        if ($(this).data('uniqueid') == uniqueid) {
            if ($(this).hasClass('seg')) {
                totalseg = (totalseg + Number($(this).val())) * nseg;
            }
            if ($(this).hasClass('ter')) {
                totalter = (totalter + Number($(this).val())) * nter;
            }
            if ($(this).hasClass('qua')) {
                totalqua = (totalqua + Number($(this).val())) * nqua;
            }
            if ($(this).hasClass('qui')) {
                totalqui = (totalqui + Number($(this).val())) * nqui;
            }
            if ($(this).hasClass('sex')) {
                totalsex = (totalsex + Number($(this).val())) * nsex;
            }
            if ($(this).hasClass('sab')) {
                totalsab = (totalsab + Number($(this).val())) * nsab;
            }
            if ($(this).hasClass('dom')) {
                totaldom = (totaldom + Number($(this).val())) * ndom;
            }

            total = totalseg + totalter + totalqua + totalqui + totalsex;

            $('#total-' + idUnidade)
                    .html(total)
                    .css('font-weight', 'bold');
        }
    });
}

$(document).on('input', '#vagas', function (event) {
    event.preventDefault;
    var limite = $(this).data('limite');
    var cls = $(this).attr('class');
    var idUnidade = $(this).data('idunidade');
    var uniqueid = $(this).data('uniqueid');
    var ano = $('[name=' + $(this).data('ano') + ']').val();

    nvagas(limite, cls, idUnidade, uniqueid, ano);
});

function postHelper(
        idunidade,
        idespec,
        idprof,
        iddia,
        totalmes,
        vagas,
        arrDatas,
        i,
        vagasutilizadas,
        callbackMsg = false
        ) {
    post(
            'Agendasame/savedist',
            '{"unidade":"' +
            idunidade +
            '","espec":"' +
            idespec +
            '","prof":"' +
            idprof +
            '","dia":"' +
            iddia +
            '","total":"' +
            totalmes +
            '","vagas":"' +
            vagas +
            '","data":"' +
            arrDatas[i] +
            '","utilizadas":"' +
            vagasutilizadas +
            '"}',
            callbackMsg
            );
}

$(document).on('click', '#btn-salvar-distribuido', function (event) {
    event.preventDefault;
    var obj = $(this);
    var idunidade;
    var mes = $('#slct-mes-grd').val();
    var ano = $('#slct-ano-grd').val();
    var form = obj.closest('form');
    var formdata = $('#frm-dist :input[name=idunidade]').serializeArray();

    countDaysgetDates(mes, ano);

    $.each(formdata, function (key, value) {
        idunidade = value['value'];

        $('#vagas[data-idunidade]').each(function () {
            var totalmes = $('#total-' + idunidade).html();
            var idespec = $(this).data('idespec');
            var idprof = $(this).data('idprof');
            var iddia = $(this).data('iddia');

            if ($(this).data('idunidade') == idunidade) {
                //console.log($(this).val());
                if ($(this).hasClass('seg')) {
                    for (var i = 0; i < datesseg.length; i++) {
                        postHelper(
                                idunidade,
                                idespec,
                                idprof,
                                iddia,
                                totalmes,
                                $(this).val(),
                                datesseg,
                                i,
                                $('#seg').html()
                                );
                    }
                }
                if ($(this).hasClass('ter')) {
                    for (var i = 0; i < datester.length; i++) {
                        postHelper(
                                idunidade,
                                idespec,
                                idprof,
                                iddia,
                                totalmes,
                                $(this).val(),
                                datester,
                                i,
                                $('#ter').html()
                                );
                    }
                }
                if ($(this).hasClass('qua')) {
                    for (var i = 0; i < datesqua.length; i++) {
                        postHelper(
                                idunidade,
                                idespec,
                                idprof,
                                iddia,
                                totalmes,
                                $(this).val(),
                                datesqua,
                                i,
                                $('#qua').html()
                                );
                    }
                }
                if ($(this).hasClass('qui')) {
                    for (var i = 0; i < datesqui.length; i++) {
                        postHelper(
                                idunidade,
                                idespec,
                                idprof,
                                iddia,
                                totalmes,
                                $(this).val(),
                                datesqui,
                                i,
                                $('#qui').html()
                                );
                    }
                }
                if ($(this).hasClass('sex')) {
                    for (var i = 0; i < datessex.length; i++) {
                        postHelper(
                                idunidade,
                                idespec,
                                idprof,
                                iddia,
                                totalmes,
                                $(this).val(),
                                datessex,
                                i,
                                $('#sex').html()
                                );
                    }
                }
                if ($(this).hasClass('sab')) {
                    for (var i = 0; i < datessab.length; i++) {
                        postHelper(
                                idunidade,
                                idespec,
                                idprof,
                                iddia,
                                totalmes,
                                $(this).val(),
                                datessab,
                                i,
                                $('#sab').html()
                                );
                    }
                }
                if ($(this).hasClass('dom')) {
                    for (var i = 0; i < datesdom.length; i++) {
                        postHelper(
                                idunidade,
                                idespec,
                                idprof,
                                iddia,
                                totalmes,
                                $(this).val(),
                                datesdom,
                                i,
                                $('#dom').html()
                                );
                    }
                }
            }
        });
    });
    messagesHandler(
            '{"action":"modal","content":"Salvo com sucesso!","typemsg":"success"}'
            );
    //console.log(datesseg,datester);
});

$(document).on('click', '#btn-send-pac', function (event) {
    event.preventDefault;
    var obj = $(this);
    var urlroot = obj.data('url');
    var id = obj.data('id');
    var nasc = $('#inp-dtnasc-' + id).val();
    var nome = $('#inp-paciente-' + id).val();

    if (
            $('#inp-dtnasc-' + id).val().length < 10 ||
            $('#inp-paciente-' + id).val().length < 5
            ) {
        messagesHandler(
                '{"action":"modal","content":"Verificar campos <strong>Nascimento e Nome</strong>!<br><br>Não podem ser vazios.","typemsg":"danger"}'
                );
    } else {
        strJSON =
                '{"id":"' +
                id +
                '","nasc":"' +
                nasc +
                '","nome":"' +
                nome +
                '","sts":"1"}';
        var JSONObject = JSON.parse(strJSON);

        $.ajax({
            type: 'POST',
            url: urlroot + 'Agendasame/updatevagaubs',
            data: JSONObject,
            success: function (result) {
                $('#btn-send-icon-' + id)
                        .removeClass('glyphicon glyphicon-cloud-upload')
                        .addClass('glyphicon glyphicon-ok');
                $('[name=btn-send-pac-' + id + ']')
                        .removeClass('btn btn-danger')
                        .addClass('btn btn-primary');
                $('#pac-status-' + id)
                        .html('ENVIADO...')
                        .removeClass('text-danger')
                        .addClass('text-primary');
            },
        }).done(function () {});
    }
});

function updatePacNullHelper(id) {
    $('#btn-send-icon-' + id)
            .removeClass('glyphicon glyphicon-ok')
            .addClass('glyphicon glyphicon-user');
    $('[name=btn-send-pac-' + id + ']')
            .removeClass('btn btn-primary')
            .addClass('btn btn-danger');
    $('#pac-status-' + id)
            .html('DISPONÍVEL')
            .addClass('text-danger');
}

function updatePacNull(id, urlroot) {
    var JSONObject = JSON.parse(
            '{"id":"' + id + '","nasc":"0000-00-00","nome":"","sts":"0"}'
            );

    $.ajax({
        type: 'POST',
        url: urlroot + 'Agendasame/updatevagaubs',
        data: JSONObject,
        success: function (result) {
            updatePacNullHelper(id);
        },
    }).done(function () {});
}

var nasc;
var nome;

$(document).on('focusin', 'input[name=inp-paciente]', function (event) {
    event.preventDefault;
    var obj = $(this);
    var id = obj.data('id');
    nome = obj.val() + id;
});

$(document).on('blur', 'input[name=inp-paciente]', function (event) {
    event.preventDefault;
    var obj = $(this);
    var id = obj.data('id');
    var urlroot = $('#btn-send-pac').data('url');

    if (nome !== obj.val() + id) {
        updatePacNullHelper(id);
    }

    if (obj.val() == '') {
        updatePacNull(id, urlroot);
    }
});

$(document).on('input', 'input[name=inp-paciente]', function (event) {
    event.preventDefault;
    var obj = $(this);
    var id = obj.data('id');

    updatePacNullHelper(id);
});

$(document).on('focusin', 'input[name=inp-dtnasc]', function (event) {
    event.preventDefault;
    var obj = $(this);
    var id = obj.data('id');

    nasc = obj.val() + id;
});

$(document).on('blur', 'input[name=inp-dtnasc]', function (event) {
    event.preventDefault;
    var obj = $(this);
    var id = obj.data('id');
    var urlroot = $('#btn-send-pac').data('url');

    if (nasc !== obj.val() + id) {
        updatePacNullHelper(id);
    }

    if (obj.val() == '//') {
        updatePacNull(id, urlroot);
    }
});

$(document).on('change', '#slct-unidade-ubs', function (event) {
    event.preventDefault;

    $('#slct-mes-ubs').val('');
    $('#vagas-ubs').fadeOut(600);
});

$(document).on('change', '#slct-unidade-patrimonio', function (event) {
    //event.preventDefault;
    var obj = $(this);
    var id = obj.val();


    populateSelect(GLOBAL_URL + 'Daopatrimonio/slctSalas/' + id, 'slct-salas', 'descricao');

});

$(document).on('change', '#slct-desfecho', function (event) {
    event.preventDefault;

    if ($(this).val() == 1) {
        $('#inp-tempo').prop('disabled', false);
        $('#slct-tempo').prop('disabled', false);
        $('#inp-data-retorno').prop('disabled', false);
    } else {
        $('#inp-tempo').prop('disabled', true);
        $('#slct-tempo').prop('disabled', true);
        $('#inp-data-retorno').prop('disabled', true);
        $('#inp-data-retorno').val('');
    }
});

$(document).on('change', '#slct-unidade,#slct-espec,#slct-prof', function (
        event
        ) {
    event.preventDefault;

    $('#slct-mes-perdas').val('');
    $('#perdas').fadeOut(600);
});

$(document).on('click', '#btn-agenda-pac', function (event) {
    event.preventDefault;
    var obj = $(this);
    var id = obj.data('id');

    var JSONObject = JSON.parse('{"id":"' + id + '","sts":"2"}');

    if (
            $('#inp-dtnasc-' + id).val().length < 10 ||
            $('#inp-paciente-' + id).val().length < 5
            ) {
        messagesHandler(
                '{"action":"modal","content":"Verificar campos <strong>Nascimento e Nome</strong>!<br><br>Não podem ser vazios.","typemsg":"danger"}'
                );
    } else {
        $.ajax({
            type: 'POST',
            url: GLOBAL_URL + 'Agendasame/updateAgendaUBS',
            data: JSONObject,
            success: function (result) {
                $('#btn-send-icon-' + id)
                        .removeClass('glyphicon glyphicon-ok')
                        .addClass('glyphicon glyphicon-saved');
                $('[name=btn-send-pac-' + id + ']')
                        .removeClass('btn btn-primary btn-danger')
                        .addClass('btn btn-success');
                $('#pac-status-' + id)
                        .html('AGENDADO')
                        .addClass('text-success');
                $('#inp-dtnasc-' + id).attr('disabled', 'disabled');
                $('#inp-paciente-' + id).attr('disabled', 'disabled');
                $('#btn-send-icon-' + id).attr('disabled', 'disabled');
                $('[name=btn-send-pac-' + id + ']').attr('disabled', 'disabled');
            },
        }).done(function () {});
    }
});

$(document).on('click', '#btn-del-agenda-pac', function (event) {
    event.preventDefault;
    var obj = $(this);
    var id = obj.data('id');

    var JSONObject = JSON.parse('{"id":"' + id + '","sts":"1"}');

    if (
            $('#inp-dtnasc-' + id).val().length < 10 ||
            $('#inp-paciente-' + id).val().length < 5
            ) {
        messagesHandler(
                '{"action":"modal","content":"Verificar campos <strong>Nascimento e Nome</strong>!<br><br>Não podem ser vazios.","typemsg":"danger"}'
                );
    } else {
        $.ajax({
            type: 'POST',
            url: GLOBAL_URL + 'Agendasame/updateAgendaUBS',
            data: JSONObject,
            success: function (result) {
                $('#btn-send-icon-' + id)
                        .removeClass('glyphicon glyphicon-saved')
                        .addClass('glyphicon glyphicon-ok');
                $('[name=btn-send-pac-' + id + ']')
                        .removeClass('btn btn-success btn-danger')
                        .addClass('btn btn-primary');
                $('#pac-status-' + id)
                        .html('ENVIADO')
                        .removeClass('text-success text-danger')
                        .addClass('text-primary');
                $('#inp-dtnasc-' + id).removeAttr('disabled');
                $('#inp-paciente-' + id).removeAttr('disabled');
                $('#btn-send-icon-' + id).removeAttr('disabled');
                $('[name=btn-send-pac-' + id + ']').removeAttr('disabled');
            },
        }).done(function () {});
    }
});

$(document).on('click', '#refresh-agendamentos-aguardando', function () {
    location.reload();
});

function newtab(url, params = null) {
    if (params != null) {
        window.open(GLOBAL_URL + url + '/' + eachParams(params), '_blank');
    } else {
        window.open(GLOBAL_URL + url, '_blank');
    }
    $body.removeClass('loading');
}

$(document).on('click', '#btn-imp-perdas', function () {
    var url = $(this).data('url');
    var params = $(this).data('params');

    if ($('#slct-mes-perdas').val() !== '') {
        newtab(url, params);
    } else {
        messagesHandler(
                '{"action":"modal","content":"Verificar campo <strong>Mês </strong><br>Não pode ser vazio.","typemsg":"danger"}'
                );
    }
});

$(document).on('click', '#btn-imp-grade,#btn-imp-grade-resumo', function () {
    var url = $(this).data('url');
    var params = $(this).data('params');

    if ($('#slct-mes-grd').val() !== '') {
        newtab(url, params);
    } else {
        messagesHandler(
                '{"action":"modal","content":"Verificar campo <strong>Mês </strong><br>Não pode ser vazio.","typemsg":"danger"}'
                );
    }
});

$(document).on('click', '#btn-menu-ubs', function () {
    var url = $(this).data('url');
    var params = $(this).data('params');

    newtab(url, params);
});

$(document).on('click', '#adm-link', function () {
    var url = $(this).data('url');
    var params = $(this).data('params');

    newtab(url, params);
});

$(document).on('click', '#btn-imp-inventario', function () {
    var url = $(this).data('url');
    var params = $(this).data('params');

    newtab(url, params);
});

$(document).on('changeDate', '#dtp-calendario-ame', function (event) {
    event.preventDefault;
    var data = $(this).datepicker('getFormattedDate');
    var input = $(this);

    $('#dash-agendas').load(
            GLOBAL_URL + 'Notificacoes/agendas/' + validateData(data, 'BR', 'EN')
            );
});

$('#inp-pac').on('change', function () {
    var id_pac = $('#id_pac').val();
    $('#search-nasc-pac').val('');
    $('#container-retornos').fadeIn('slow');
    $('#retornos-cadastrados').load(GLOBAL_URL + 'Retornos/get/' + id_pac);
});

$('#inp-consulta-pac').on('change', function () {
    var id_pac = $('#id_consulta_pac').val();
    $('#container-consultas').fadeIn('slow');
    $('#container-consultas').load(
            GLOBAL_URL + 'Retornos/getconsulta/' + id_pac + '/null/null'
            );
});

$('#inp-consulta-pac').on('click', function () {
    $('#inp-consulta-nasc').val('');
});

$('#inp-consulta-nasc').on('click', function () {
    $('#inp-consulta-pac').val('');
});

$(document).on('click', '#btn-submit-paciente, #btn-update-paciente', function () {
    var url = $(this).attr('href') + '/';
    var params = $(this).data('params');

    if ($('#inp-nome').val().length < 10) {

        messagesHandler(
                '{"action":"modal","content":"Verificar campo <strong>Nome </strong><br>Não pode ser vazio ou conter somente o primeiro nome.","typemsg":"danger"}'
                );
        return;

    } else if ($('#inp-cad-dtnasc').val().length < 10) {
        messagesHandler(
                '{"action":"modal","content":"Verificar campo <strong>Data de Nascimento </strong><br>Não pode ser vazio ou conter data inválida.","typemsg":"danger"}'
                );
        $('#inp-cad-dtnasc').focus();
        return;

    } else if ($('#inp-cpf').val().length < 14) {
        messagesHandler(
                '{"action":"modal","content":"Verificar campo <strong>CPF </strong><br>Não pode ser vazio.","typemsg":"danger"}'
                );
        return;

    } else if ($('#inp-sexo').val() != 'M' && $('#inp-sexo').val() != 'F') {
        messagesHandler(
                '{"action":"modal","content":"Verificar campo <strong>Sexo </strong><br>Não pode ser vazio.","typemsg":"danger"}'
                );
        $('#inp-sexo').focus();
        return;

    } else if ($('#inp-tel').val().length < 10) {
        messagesHandler(
                '{"action":"modal","content":"Verificar campo <strong>Contato </strong><br>Não pode ser vazio.","typemsg":"danger"}'
                );
        $('#inp-tel').focus();
        return;

    } else if ($('#inp-mae').val().length < 4) {
        messagesHandler(
                '{"action":"modal","content":"Verificar campo <strong>Nome da mãe </strong><br>Não pode ser vazio.","typemsg":"danger"}'
                );
        $('#inp-mae').focus();
        return;

    } else {
        $.ajax({
            type: 'GET',
            url: GLOBAL_URL + url + eachParams(params),
            success: function (result) {
                closeModal();
            },
        }).done(function () {
            messagesHandler(
                    '{"action":"modal","content":"Salvo com sucesso!","typemsg":"success"}'
                    );
            $('#inp-id').val('');
            $('#inp-nome').val('');
            $('#inp-cad-dtnasc').val('');
            $('#inp-pront').val('');
            $('#inp-cpf').val('');
            $('#inp-tel').val('');
            $('#inp-mae').val('');
            $('#inp-sexo').val('');
            
            $('#inp-cep').val('');
            $('#inp-tipo-log').val('');
            $('#inp-logra').val('');
            $('#inp-numero').val('');
            $('#inp-bairro').val('');
            $('#inp-complemento').val('');
            
            $('#btn-submit-paciente').show();
            $('#btn-update-paciente').hide();
            $('#btn-cancel-update').hide();
            $('#btn-delete-paciente').addClass('hidden');
        });
    }
}
);

$(document).on('click', '#btn-submit-paciente-modal', function () {
    var url = $(this).attr('href') + '/';
    var params = $(this).data('params');

    if ($('#inp-nome-modal').val().length < 4) {
        messagesHandler(
                '{"action":"modal","content":"Verificar campo <strong>Nome </strong><br>Não pode ser vazio ou conter somente o primeiro nome.","typemsg":"danger"}'
                );
       //  $('#inp-nome-modal').focus();
        return;
    } else if ($('#inp-cad-dtnasc-modal').val().length < 10) {
        messagesHandler(
                '{"action":"modal","content":"Verificar campo <strong>Data de Nascimento </strong><br>Não pode ser vazio ou conter data inválida.","typemsg":"danger"}'
                );
      //  $('#inp-cad-dtnasc-modal').focus();
        return;
    } else if ($('#inp-sexo-modal').val() !== 'M' && $('#inp-sexo-modal').val() !== 'F') {
        messagesHandler(
                '{"action":"modal","content":"Verificar campo <strong>Sexo </strong><br>Não pode ser vazio.","typemsg":"danger"}'
                );
      //  $('#inp-sexo-modal').focus();
        return;
    }else {
        $.ajax({
            type: 'GET',
            url: GLOBAL_URL + url + eachParams(params),
            success: function (result) {
                if ($('#btn-add-oci').length) {
                    try {
                        var resposta = typeof result === 'string' ? JSON.parse(result) : result;
                        var paciente = resposta && resposta.success ? resposta.paciente : null;

                        if (paciente) {
                            $('#inp-id').val(paciente.id || '');
                            $('#inp-nome').val(paciente.nome || '');
                            $('#inp-cad-dtnasc').val(
                                validateData(paciente.dtnasc, 'EN', 'BR') || paciente.dtnasc || ''
                            );
                            atualizarListaProcedimentosSecundariosOci();
                        }
                    } catch (e) {
                        console.error('Não foi possível carregar o paciente recém-cadastrado na OCI.', e);
                    }
                }
                closeModal();
            },
        }).done(function () {
            messagesHandler('{"action":"modal","content":"Salvo com sucesso!","typemsg":"success"}');
            $('#inp-cad-dtnasc-modal').val('');
            $('#inp-nome-modal').val('');
            $('#inp-cpf-modal').val('');
            $('#inp-mae-modal').val('');
            $('#inp-tel-modal').val('');            
            $('#inp-cep-modal').val('');
            $('#inp-numero-modal').val('');           
        });
    }
}
);

$(document).on('shown.bs.modal', '.modal', function () {
    $('#inp-cad-dtnasc-modal').val($('#inp-cad-dtnasc').val());
    $('#inp-nome-modal').val($('#inp-nome').val());
});

$(document).on('click', '#btn-submit-servidor, #btn-update-servidor', function () {
    var url = $(this).attr('href') + '/';
    var params = $(this).data('params');

    if ($('#inp-nome-servidor').val().length < 3) {
        messagesHandler(
                '{"action":"modal","content":"Verificar campo <strong>Nome </strong><br>Não pode ser vazio.","typemsg":"danger"}'
                );
        return;

    } else if ($('#inp-cpf-servidor').val().length < 14) {
        messagesHandler(
                '{"action":"modal","content":"Verificar campo <strong>CPF </strong><br>Não pode ser vazio.","typemsg":"danger"}'
                );
        return;

    } else {
        $.ajax({
            type: 'GET',
            url: GLOBAL_URL + url + eachParams(params),
            success: function () {
                closeModal();
            }
        }).done(function () {
            messagesHandler(
                    '{"action":"modal","content":"Salvo com sucesso!","typemsg":"success"}'
                    );
            $('#inp-id').val('');
            $('#inp-nome-servidor').val('');
            $('#inp-cpf-servidor').val('');
        });
    }
}
);

$(document).on('click', '#btn-submit-usuario, #btn-update-usuario', function () {
    var url = $(this).attr('href') + '/';
    var params = $(this).data('params');

    if ($('#inp-nome-usuario').val().length < 3) {
        messagesHandler('{"action":"modal","content":"Verificar campo <strong>Nome </strong><br>Não pode ser vazio.","typemsg":"danger"}');
        return;

    } else if ($('#inp-cpf-usuario').val().length < 11) {
        messagesHandler('{"action":"modal","content":"Verificar campo <strong>CPF </strong><br>Não pode ser vazio.","typemsg":"danger"}');
        return;
        
    } else if (!validateData($('#inp-nasc-usuario').val(), 'BR', 'EN')) {
        messagesHandler('{"action":"modal","content":"Verificar campo <strong>Nascimento </strong><br>Não pode ser vazio.","typemsg":"danger"}');
        return;

    } else if ($('#inp-pass-usuario').val().length < 6 || $('#inp-pass2-usuario').val().length < 6) {
        messagesHandler('{"action":"modal","content":"Verificar campo <strong>Senha </strong><br>Não pode ser vazio ou conter menos de 6 caracteres.","typemsg":"danger"}');
        return;

    } else if ($('#inp-pass-usuario').val() != $('#inp-pass2-usuario').val()) {
        messagesHandler('{"action":"modal","content":"Senhas não conferem!","typemsg":"danger"}');
        return;

    } else {
        $.ajax({
            type: 'GET',
            url: GLOBAL_URL + url + eachParams(params),
            success: function () {
                closeModal();
            }
        }).done(function () {
            messagesHandler(
                    '{"action":"modal","content":"Salvo com sucesso!","typemsg":"success"}'
                    );
            $('#inp-id').val('');
            $('#inp-nome-usuario').val('');
            $('#inp-cpf-usuario').val('');
            $('#inp-nasc-usuario').val('');
            $('#inp-email-usuario').val('');
            $('#inp-pass-usuario').val('');
            $('#inp-pass2-usuario').val('');
            $('#inp-cadastro-usuario').prop('checked', false);

            $('#btn-submit-usuario').show();
            $('#btn-update-usuario').hide();
            $('#btn-cancel-update-usuario').hide();
            $('#btn-delete-usuario').addClass('hidden');

        });
    }
}
);

$(document).on('click', '#btn-salvarEncaixe', function () {
    var url = $(this).attr('href') + '/';
    var params = $(this).data('params');

    if ($('#slct-espec-encaixe').val() == '') {
        messagesHandler('{"action":"modal","content":"Verificar campo <strong>Especialidade </strong><br>Não pode ser vazio.","typemsg":"danger"}');
        return;

    } else if ($('#slct-prof-encaixe').val() == '') {
        messagesHandler('{"action":"modal","content":"Verificar campo <strong>Profissional </strong><br>Não pode ser vazio.","typemsg":"danger"}');
        return;

    } else if ($('#dtp-data-encaixe').val() == '') {
        messagesHandler('{"action":"modal","content":"Selecione uma <strong>Data </strong><br>Não pode ser vazio.","typemsg":"danger"}');
        return;

    } else if ($('#qtd-encaixes').val() == '') {
        messagesHandler('{"action":"modal","content":"Verificar campo <strong>Qtd </strong><br>Não pode ser vazio.","typemsg":"danger"}');
        return;

    } else {
        $.ajax({
            type: 'GET',
            url: GLOBAL_URL + url + eachParams(params),
            success: function () {
                messagesHandler('{"action":"modal","content":"Salvo com sucesso!","typemsg":"success"}');
            }
        }).done(function () {
            setTimeout(function () {
                $('#container-encaixes').load(GLOBAL_URL + 'Agendasame/getEncaixes/' + $('#slct-espec-encaixe').val() + '/' + $('#slct-prof-encaixe').val() + '/' + validateData($('[name=dtp-data-encaixe]').val(), 'BR', 'EN') + '/' + validateData($('[name=dtp-data-encaixe]').val(), 'BR', 'EN'));
            }, 1000);
        });
    }
}
);

$(document).on('click', '#btn-update-retorno', function () {
    var url = $(this).data('url') + '/';
    var params = $(this).data('edit-params');

    $.ajax({
        type: 'GET',
        url: GLOBAL_URL + url + eachParams(params),
        success: function (result) {
            closeModal();
        },
    }).done(function () {
        messagesHandler(
                '{"action":"modal","content":"Alterado com sucesso!","typemsg":"success"}'
                );
    });
});

$(document).on('click', '#btn-save-aviso', function () {
    var url = $(this).attr('href') + '/';
    var params = $(this).data('params');

    if ($('#area-painel-mensagem').val().length > 4) {
        //console.log(eachParams(params));

        $.ajax({
            type: 'GET',
            url: GLOBAL_URL + url + eachParams(params),
            success: function (result) {
                messagesHandler(
                        '{"action":"modal","content":"Salvo com sucesso!","typemsg":"success"}'
                        );
            },
        }).done(function (result) {
            if (result) {
                setTimeout(function () {
                    location.reload();
                }, 1500);
            }
        });
    } else {
        messagesHandler(
                '{"action":"modal","content":"Digite sua mensagem!","typemsg":"danger"}'
                );
    }
});

$('#slct-aviso-sts').on('change', function () {
    setTimeout(function () {
        location.reload();
    }, 1500);
});

$('[name=link-confirm-new-message]').on('click', function () {
    var params = $(this).data('params');
    var id = $(this).data('id');

    $.ajax({
        type: 'GET',
        url: GLOBAL_URL + 'Notificacoes/confirmnewmessage/' + eachParams(params),
        success: function (result) {
            $('#link-confirm-new-message-' + id).hide();
            $('#container-message-' + id).html(
                    '<span class="label label-default"><i>Lida</i> <span id="message-checked" class="glyphicon glyphicon-ok"></span></span>'
                    );
        },
    }).done(function (result) {});
});

$(document).on('click', '[name=btn-select-paciente]', function () {
    var id = $(this).data('id');
    var params = $('#btn-select-paciente-' + id).data('params');

    $('#inp-id').val(id);
    $('#inp-nome').val(params['nome']);
    $('#inp-cad-dtnasc').val(validateData(params['dtnasc'], 'EN', 'BR'));
    atualizarListaProcedimentosSecundariosOci();
    $('#inp-pront').val(params['pront']);
    $('#inp-cpf').val(formatarCPF(params['cpf']));
    $('#inp-tel').val(params['contato']);
    $('#inp-mae').val(params['mae']);
    $('#inp-sexo').val(params['sexo']);

    if (params['idLogra'] != 0) {
        $('#inp-cep').val(params['cep']);

        const select = $('#inp-tipo-log');
        // procura o option com o mesmo texto e seleciona
        select.find('option').each(function () {
            if ($(this).text().toUpperCase() === params['tipo']) {
                $(this).prop('selected', true);
                return false; // interrompe o loop
            }
        });

        $('#inp-logra').val(params['logradouro']);
        $('#inp-bairro').val(params['bairro']);
        $('#inp-numero').val(params['numero']);
        $('#inp-complemento').val(params['complemento']);
    }

    $('#btn-submit-paciente').hide();
    $('#btn-update-paciente').show();
    $('#btn-cancel-update').show();
    $('#btn-delete-paciente').removeClass('hidden');
    closeModal();
});

$(document).on('click', '[name=btn-select-servidor]', function () {
    var id = $(this).data('id');
    var params = $('#btn-select-servidor-' + id).data('params');

    $('#inp-id').val(id);
    $('#inp-nome-servidor').val(params['nome']);
    $('#inp-cpf-servidor').val(params['cpf']);

    $('#btn-submit-servidor').hide();
    $('#btn-update-servidor').show();
    $('#btn-cancel-update-servidor').show();
    $('#btn-delete-servidor').removeClass('hidden');
    closeModal();
});

$(document).on('click', '[name=btn-select-usuario]', function () {
    var id = $(this).data('id');
    var params = $('#btn-select-usuario-' + id).data('params');

    $('#inp-id').val(id);
    $('#inp-nome-usuario').val(params['nome']);
    $('#inp-cpf-usuario').val(params['cpf']);
    $('#inp-nasc-usuario').val(validateData(params['nasc'],'EN','BR'));
    $('#inp-email-usuario').val(params['email']);
    if (params['cad'] == 1) {
        $('#inp-cadastro-usuario').prop('checked', true);
    } else {
        $('#inp-cadastro-usuario').prop('checked', false);
    }

    $('#inp-pass-usuario').val(params['pass']);
    $('#inp-pass2-usuario').val(params['pass']);

    $('#btn-submit-usuario').hide();
    $('#btn-update-usuario').show();
    $('#btn-cancel-update-usuario').show();
    $('#btn-delete-usuario').removeClass('hidden');
    closeModal();
});

$(document).on('click', '#btn-cancel-update, #btn-cancel-update-servidor, #btn-cancel-update-usuario', function () {
    $('#inp-id').val('');
    $('#inp-nome').val('');
    $('#inp-cpf').val('');
    $('#inp-mae').val('');
    $('#inp-sexo').val('');
    $('#inp-cep').val('');
    $('#inp-tipo-log').val('');
    $('#inp-logra').val('');
    $('#inp-numero').val('');
    $('#inp-bairro').val('');
    $('#inp-complemento').val('');

    $('#inp-nome-servidor').val('');
    $('#inp-cpf-servidor').val('');

    $('#inp-nome-usuario').val('');
    $('#inp-cpf-usuario').val('');
    $('#inp-email-usuario').val('');
    $('#inp-pass-usuario').val('');
    $('#inp-pass2-usuario').val('');
    $('#inp-cadastro-usuario').prop('checked', false);

    $('#inp-cad-dtnasc').val('');
    $('#inp-pront').val('');
    $('#inp-tel').val('');
    $('#btn-submit-paciente').show();
    $('#btn-update-paciente').hide();
    $('#btn-cancel-update').hide();
    $('#btn-delete-paciente').addClass('hidden');

    $('#btn-submit-servidor').show();
    $('#btn-update-servidor').hide();
    $('#btn-cancel-update-servidor').hide();
    $('#btn-delete-servidor').addClass('hidden');

    $('#btn-submit-usuario').show();
    $('#btn-update-usuario').hide();
    $('#btn-cancel-update-usuario').hide();
    $('#btn-delete-usuario').addClass('hidden');
});

$(document).on('click', '#btn-show-usuario-pass', function () {
    if ($('#inp-pass-usuario').attr('type') == 'password') {
        $('#inp-pass-usuario').attr('type', 'text');
        $('#span-pass').removeClass('glyphicon glyphicon-eye-open').addClass('glyphicon glyphicon-eye-close');
    } else {
        $('#inp-pass-usuario').attr('type', 'password');
        $('#span-pass').removeClass('glyphicon glyphicon-eye-close').addClass('glyphicon glyphicon-eye-open');
    }
});

$(document).on('click', '#btn-show-usuario-pass2', function () {
    if ($('#inp-pass2-usuario').attr('type') == 'password') {
        $('#inp-pass2-usuario').attr('type', 'text');
        $('#span-pass2').removeClass('glyphicon glyphicon-eye-open').addClass('glyphicon glyphicon-eye-close');
    } else {
        $('#inp-pass2-usuario').attr('type', 'password');
        $('#span-pass2').removeClass('glyphicon glyphicon-eye-close').addClass('glyphicon glyphicon-eye-open');
    }
});

$(document).on('click', '#btn-save-retorno', function (event) {
    event.preventDefault();
    let data = $('#inp-data-consulta').val();
    let pac = $('#inp-pac').val();
    let prof = $('#slct-prof').val();

    if (pac.length < 3) {
        messagesHandler(
                '{"action":"modal","content":"Selecione um Paciente!","typemsg":"danger"}'
                );
        return;
    } else if (data.length < 10) {
        messagesHandler(
                '{"action":"modal","content":"Digite ou selecione uma data!","typemsg":"danger"}'
                );
        return;
    } else if (prof == '') {
        messagesHandler(
                '{"action":"modal","content":"Selecione um Profissional!","typemsg":"danger"}'
                );
        return;
    } else {
        messagesHandler(
                '{"action":"modal","content":"Cadastrado com sucesso!","typemsg":"success"}'
                );
    }
});

$(document).on('click', '#btn-save-patrimonio', function () {
    setTimeout(function () {
        $('#inp-pat').val('');
        $('#inp-qtd').val(1);
    }, 1500);
});

$(document).on('change', '#slct-espec-encaixe', function (
        event
        ) {
    event.preventDefault;
    let url = $(this).attr('href');
    let idEspec = $(this).val();

    populateSelect(GLOBAL_URL + url + '/' + idEspec, 'slct-prof-encaixe', 'nome');
});

function contextoProcedimentosSecundariosOci() {
    var data = validateData($('#dtp-data-oci').val(), 'BR', 'EN');
    var paciente = $('#inp-id').val();
    var medico = $('#inp-medico').val();
    return data && paciente && medico && $('#slct-oci-proced').val() === '5'
        ? GLOBAL_URL + 'OCI/loadProcedSec/' + data + '/' + paciente + '/' + medico
        : '';
}

function atualizarListaProcedimentosSecundariosOci() {
    var $lista = $('#proceds-secs');
    var url = contextoProcedimentosSecundariosOci();
    var consulta = $lista.data('consulta-procedimentos');
    if (consulta) consulta.abort();
    $lista.empty();

    if (url) {
        $lista.data('consulta-procedimentos', $.get(url).done(function (html) {
            if (contextoProcedimentosSecundariosOci() === url) $lista.html(html);
        }));
    }
}

function avisarProcedimentoSecundarioOci(mensagem) {
    BootstrapDialog.alert({
        cssClass: 'sm-dialog',
        title: 'Procedimento secundário',
        type: BootstrapDialog.TYPE_WARNING,
        message: mensagem
    });
}

$(document).on('click', '#btn-add-proced-sec', function () {
    var $botao = $(this);
    var $select = $('#slct-oci-proced-sec');
    var $quantidade = $('#inp-qtd-proced-sec');
    var dados = {
        idPac: $('#inp-id').val(),
        data: validateData($('#dtp-data-oci').val(), 'BR', 'EN'),
        procedimento: $('#slct-oci-proced').val(),
        codigo: $select.val(),
        qtd: $quantidade.val()
    };

    if (!dados.idPac || !dados.data || !dados.codigo || !/^\d+$/.test(dados.qtd) ||
        dados.qtd < 1 || dados.qtd > 100) {
        avisarProcedimentoSecundarioOci('Selecione o paciente, informe uma data válida, escolha o procedimento e indique uma quantidade entre 1 e 100.');
        return;
    }

    var contexto = contextoProcedimentosSecundariosOci();
    if (!contexto || $botao.data('salvando')) return;

    var $adicionarOci = $('#btn-add-oci');
    $botao.data('salvando', true).prop('disabled', true);
    $adicionarOci.prop('disabled', true);

    $.ajax({
        type: 'POST',
        dataType: 'json',
        url: GLOBAL_URL + 'OCI/saveProcedSec',
        data: dados
    }).done(function (resposta) {
        if (resposta.erro) {
            avisarProcedimentoSecundarioOci(resposta.mensagem);
            return;
        }
        if (contextoProcedimentosSecundariosOci() === contexto) {
            if ($select.val() === dados.codigo) {
                $select.val('');
                $quantidade.val(1);
            }
            atualizarListaProcedimentosSecundariosOci();
        }
    }).fail(function (xhr) {
        var resposta = xhr.responseJSON;
        avisarProcedimentoSecundarioOci(resposta && resposta.mensagem
            ? resposta.mensagem : 'Não foi possível gravar o procedimento secundário.');
    }).always(function () {
        $botao.removeData('salvando').prop('disabled', $('#slct-oci-proced').val() !== '5');
        $adicionarOci.prop('disabled', false);
    });
});

$(document).on('click', '#btn-add-oci', function () {
    var url = $(this).attr('href') + '/';
    var params = $(this).data('params');
    var pacienteEnviado = $('#inp-id').val();

    if ($('#inp-cad-dtnasc').val() == '') {
        messagesHandler('{"action":"modal","content":"Verificar campo <strong>Nascimento </strong>","typemsg":"danger"}');
        return;

    } else if ($('#inp-nome').val() == '') {
        messagesHandler('{"action":"modal","content":"Verificar campo <strong>Nome </strong>","typemsg":"danger"}');
        return;

    } else if ($('#dtp-data-oci').val() == '') {
        messagesHandler('{"action":"modal","content":"Verificar campo <strong>Data da OCI </strong>","typemsg":"danger"}');
        return;

    } else if ($('#slct-oci-proced').val() == '') {
        messagesHandler('{"action":"modal","content":"Selecione um  <strong>Procedimento </strong>","typemsg":"danger"}');
        return;

    } else if ($('#slct-oci-cid').val() == '') {
        messagesHandler('{"action":"modal","content":"Selecione um <strong>CID </strong>","typemsg":"danger"}');
        return;

    } else {
        var codigoProcedimento = codigoOciSelecionada();
        if (codigoProcedimento === '0902010026') {
            var idadePaciente = idadeNaDataOci($('#inp-cad-dtnasc').val(), $('#dtp-data-oci').val());

            if (idadePaciente !== null && idadePaciente < 9) {
                BootstrapDialog.alert({
                    cssClass: 'sm-dialog',
                    type: BootstrapDialog.TYPE_WARNING,
                    title: 'OCI não permitida',
                    message: 'A OCI de Oftalmologia (0902010026) não pode ser lançada para paciente menor de 9 anos. Idade na data da OCI: ' + idadePaciente + ' ano(s).'
                });
                return;
            }
        }

        $.ajax({
            type: 'GET',
            dataType: 'json',
            url: GLOBAL_URL + url + eachParams(params),
            success: function (resposta) {
                if (resposta && resposta.erro) {
                    BootstrapDialog.alert({
                        cssClass: 'sm-dialog',
                        type: BootstrapDialog.TYPE_WARNING,
                        title: resposta.codigo === 'ortopedia_sem_secundario' ? 'Procedimento secundário obrigatório' : 'OCI não permitida',
                        message: resposta.mensagem || 'O paciente não atende aos critérios desta OCI.',
                        onhidden: function () {
                            if (resposta.codigo === 'ortopedia_sem_secundario') {
                                $('#slct-oci-proced-sec').focus();
                            }
                        }
                    });
                    return;
                }

                if ($('#inp-id').val() === pacienteEnviado) {
                    $('#inp-id, #inp-cad-dtnasc, #inp-nome').val('');
                    $('#slct-oci-cid, #slct-oci-cid-sec, #slct-oci-proced-sec').val('');
                    $('#inp-qtd-proced-sec').val(1);
                    atualizarListaProcedimentosSecundariosOci();
                    $('#inp-cad-dtnasc').focus();
                }
                setTimeout(function () {
                    $('#container-fila-oci').load(GLOBAL_URL + 'OCI/loadFila/' + validateData($('[name=dtp-data-oci]').val(), 'BR', 'EN') + '/' + $('#inp-medico').val() + '/' + $('#slct-oci-proced').val());
                }, 1);
            },
            error: function () {
                BootstrapDialog.alert({
                    cssClass: 'sm-dialog',
                    type: BootstrapDialog.TYPE_DANGER,
                    title: 'Erro ao adicionar OCI',
                    message: 'Não foi possível validar ou adicionar o paciente à OCI.'
                });
            }
        });
    }
}
);

function getTodayDate() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0'); // Mês (0-11) + 1
    const day = String(today.getDate()).padStart(2, '0'); // Dia
    return `${day}-${month}-${year}`; // Formato padrão ISO (YYYY-MM-DD)
}

function validarCPF(cpf) {
    cpf = cpf.replace(/[^\d]+/g, '');
    if (cpf.length !== 11 || /^(\d)\1+$/.test(cpf))
        return false;

    let soma = 0;
    for (let i = 0; i < 9; i++)
        soma += parseInt(cpf.charAt(i)) * (10 - i);
    let resto = (soma * 10) % 11;
    if (resto === 10 || resto === 11)
        resto = 0;
    if (resto !== parseInt(cpf.charAt(9)))
        return false;

    soma = 0;
    for (let i = 0; i < 10; i++)
        soma += parseInt(cpf.charAt(i)) * (11 - i);
    resto = (soma * 10) % 11;
    if (resto === 10 || resto === 11)
        resto = 0;

    return resto === parseInt(cpf.charAt(10));
}

function searchByCEP(inputCEP) {
    var params = $(inputCEP).data('params');

    $.ajax({
        type: 'GET',
        url: GLOBAL_URL + 'Pacientes/cep/' + eachParams(params),
        dataType: 'json',
        success: function (data) {
            // Preenche os campos automaticamente
            if (data.length > 0) {
                $(inputCEP).val(data[0].cep);

                // recebe tipo como texto (ex: "RUA", "AVENIDA")
                const tipoRecebido = data[0].tipo.toUpperCase();
                const select = $('#inp-tipo-log');

                // procura o option com o mesmo texto e seleciona
                select.find('option').each(function () {
                    if ($(this).text().toUpperCase() === tipoRecebido) {
                        $(this).prop('selected', true);
                        return false; // interrompe o loop
                    }
                });
                // dispara evento change, se houver listeners
                select.trigger('change');
                $('#inp-id-logra').val(data[0].id);
                $('#inp-id-logra-modal').val(data[0].id);
                $('#inp-logra').val(data[0].logradouro);
                $('#inp-bairro').val(data[0].bairro);
            } else {
                showPopupDynamic(inputCEP, 'CEP inválido');
                $(inputCEP).val('');
            }
        },
        error: function (xhr, status, error) {
            console.error('Erro:', status, error);
        }
    }).done(function (result) {
    });
}

let timeoutBusca = null;

function searchByLogra(inputLogradouro) {
    clearTimeout(timeoutBusca);
    var params = $(inputLogradouro).data('params');

    if (params.length < 3) {
        $('#resultados').hide();
        return;
    }

    timeoutBusca = setTimeout(() => {
        $.ajax({
            type: 'GET',
            url: GLOBAL_URL + 'Pacientes/logradouro/' + eachParams(params),
            dataType: 'json',
            success: function (data) {
                if (!data || data.length === 0) {
                    $('#resultados').hide();
                    return;
                }

                let html = `
                                <table style="width:100%; border-collapse:collapse;">
                                    <thead>
                                        <tr style="background:#eee; text-align:left;">
                                            <th style="padding:4px; width:80px;">CEP</th>
                                            <th style="padding:4px; width:80px;">Tipo</th>
                                            <th style="padding:4px; width:350px;">Logradouro</th>
                                            <th style="padding:4px;">Bairro</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                            `;

                data.forEach((item) => {
                    html += `
                                    <tr class="linha-endereco" style="cursor:pointer;" 
                                        data-id="${item.id}" 
                                        data-cep="${item.cep}" 
                                        data-tipo="${item.tipo}" 
                                        data-logra="${item.logradouro}" 
                                        data-bairro="${item.bairro}">
                                        <td style="padding:4px;">${item.cep}</td>
                                        <td style="padding:4px;">${item.tipo}</td>
                                        <td style="padding:4px;">${item.logradouro}</td>
                                        <td style="padding:4px;">${item.bairro}</td>
                                    </tr>
                                `;
                });

                html += '</tbody></table>';
                $('#resultados').html(html);

                const input = $('#inp-logra');
                const pos = input.offset();

                $('#resultados').show();
            },
            error: function (xhr, status, error) {
                console.error('Erro:', status, error);
            }
        }).done(function (result) {
        });
    }, 400); // delay de 400ms entre digitações
}

function searchByBairro(inputBairro) {
    clearTimeout(timeoutBusca);
    var params = $(inputBairro).data('params');

    if (params.length < 3) {
        $('#resultados').hide();
        return;
    }

    timeoutBusca = setTimeout(() => {
        $.ajax({
            type: 'GET',
            url: GLOBAL_URL + 'Pacientes/bairro/' + eachParams(params),
            dataType: 'json',
            success: function (data) {
                if (!data || data.length === 0) {
                    $('#resultados-bairro').hide();
                    return;
                }

                let html = `
                                <table style="width:100%; border-collapse:collapse;">
                                    <thead>
                                        <tr style="background:#eee; text-align:left;">
                                            <th style="padding:4px; width:80px;">CEP</th>
                                            <th style="padding:4px; width:80px;">Tipo</th>
                                            <th style="padding:4px; width:350px;">Logradouro</th>
                                            <th style="padding:4px;">Bairro</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                            `;

                data.forEach((item) => {
                    html += `
                                    <tr class="linha-endereco" style="cursor:pointer;" 
                                        data-id="${item.id}" 
                                        data-cep="${item.cep}" 
                                        data-tipo="${item.tipo}" 
                                        data-logra="${item.logradouro}" 
                                        data-bairro="${item.bairro}">
                                        <td style="padding:4px;">${item.cep}</td>
                                        <td style="padding:4px;">${item.tipo}</td>
                                        <td style="padding:4px;">${item.logradouro}</td>
                                        <td style="padding:4px;">${item.bairro}</td>
                                    </tr>
                                `;
                });

                html += '</tbody></table>';
                $('#resultados-bairro').html(html);

                const input = $('#inp-bairro');
                const pos = input.offset();

                $('#resultados-bairro').show();
            },
            error: function (xhr, status, error) {
                console.error('Erro:', status, error);
            }
        }).done(function (result) {
        });
    }, 400); // delay de 400ms entre digitações
}

$(document).on('click', '.linha-endereco', function () {
    const id = $(this).data('id');
    const cep = $(this).data('cep');
    const tipo = $(this).data('tipo');
    const logra = $(this).data('logra');
    const bairro = $(this).data('bairro');

    $('#inp-id-logra').val(id);
    $('#inp-cep').val(cep);
    $('#inp-logra').val(logra);
    $('#inp-bairro').val(bairro);

    // seleciona o tipo no select
    $('#inp-tipo-log option').each(function () {
        if ($(this).text().toUpperCase() === tipo.toUpperCase()) {
            $(this).prop('selected', true);
            return false;
        }
    });
    $('#resultados').hide();
    $('#resultados-bairro').hide();
});

// Fecha a lista se clicar fora
$(document).on('click', function (e) {
    if (!$(e.target).closest('#resultados, #inp-logra,#inp-bairro').length) {
        $('#resultados').hide();
        $('#resultados-bairro').hide();
    }
});

$(document).on('input', '#inp-cep-modal, #inp-cep', function () {
    let cep = $(this).val().replace(/\D/g, '');
    cep = cep.substring(0, 8);
    if (cep.length > 5) {
        cep = cep.substring(0, 5) + '-' + cep.substring(5);
    }
    $(this).val(cep);
});

$('#inp-cep').on('blur', function () {
    searchByCEP(this);
    $('#resultados').hide();
    $('#resultados-bairro').hide();
});

$('#inp-cep').on('keypress', function (e) {
    if (e.which === 13) { // código da tecla Enter
        e.preventDefault(); // evita enviar form
        searchByCEP(this);
        $('#resultados').hide();
        $('#resultados-bairro').hide();
    }
});

$(document).on('blur', '#inp-cep-modal', function (e) {
    if (this.value.length == 9) {
        searchByCEP(this);
    }
});

$('#inp-logra').on('keyup', function (e) {
    searchByLogra(this);
    $('#resultados-bairro').hide();
});

$('#inp-bairro').on('keyup', function (e) {
    searchByBairro(this);
    $('#resultados').hide();
});

$(document).on('change', '#slct-espec-whatsapp', function (
        event
        ) {
    event.preventDefault;
    let espec = $(this).val();
});

$(document).on('change', '#slct-oci-proced', function () {
    var $procedimento = $(this);
    $procedimento.data('oci-inicializado', true);
    carregarCamposProcedimentoOci($procedimento);
    setTimeout(function () {
        $('#container-fila-oci').load(GLOBAL_URL + 'OCI/loadFila/' + validateData($('[name=dtp-data-oci]').val(), 'BR', 'EN') + '/' + $('#inp-medico').val() + '/' + $('#slct-oci-proced').val());
    }, 1);
    atualizarListaProcedimentosSecundariosOci();
});

$(document).on('change', '#dtp-data-oci', function (event) {
    event.preventDefault;
    atualizarListaProcedimentosSecundariosOci();
    setTimeout(function () {
        $('#container-fila-oci').load(GLOBAL_URL + 'OCI/loadFila/' + validateData($('[name=dtp-data-oci]').val(), 'BR', 'EN') + '/' + $('#inp-medico').val() + '/' + $('#slct-oci-proced').val());
    }, 1);
});

$(document).on('click', '#btn-show-paciente-form', function (e) {
    e.preventDefault;
    $('#hidden-cad-pac').toggle();
});

$(document).on('input', ' #inp-cpf-modal', function () {
    const cpf = $(this).val();

    if (cpf.length == 14) {
        if (!validarCPF(cpf)) {
            showPopupDynamic(this, 'CPF inválido');
            $(this).val('');
        } 
    }
});

$(document).on('input', '#inp-cpf', function () {
    const cpf = $(this).val();

    if (cpf.length == 14) {
        if (!validarCPF(cpf)) {
            showPopupDynamic(this, 'CPF inválido');
            $(this).val('');
        } else {
             getPacienteData(cpf);
        }
    }
});

function getPacienteData(cpf){
    var cpfnumebers = cpf.replace(/\D/g, '');
     ajax('Pacientes/get/' + cpfnumebers).done(function(result){  
        if (!result || result.length === 0) { 
            return;
        }
            var id = (result[0].id); 
            var nasc = validateData((result[0].dtnasc),'EN','BR');    
            var nome = (result[0].nome);          
            var cpf = (result[0].cpf);    
            var mae = (result[0].mae);  
            var sexo = (result[0].sexo);    
            var tel = (result[0].tel);  
            var CEP = (result[0].CEP);    
            var numero = (result[0].numero);  
            var complemento = (result[0].complemento);    
            var pront = (result[0].pront);  
            var sus = (result[0].sus);    
            var obs = (result[0].obs);  
            
            $('#inp-id').val(id);
            $('#inp-cad-dtnasc').val(nasc);
            $('#inp-nome').val(nome);
            $('#inp-mae').val(mae);
            $('#inp-sexo').val(sexo);
            $('#inp-tel').val(tel);
            $('#inp-pront').val(pront);            
            $('#inp-cep').val(CEP);
             searchByCEP($('#inp-cep'));
            $('#inp-numero').val(numero);
            $('#inp-complemento').val(complemento);
           // $('#inp-cad-dtnasc').val();
           // $('#inp-cad-dtnasc').val();
        
    }).fail(function(xhr){
        console.log(xhr.responseText);     
    });
}

function CartaoSus() {
    var id = $('#inp-id').val();
    var cpf = $('#inp-cpf').val().replace(/\D/g, '');
    var Inpsexo = $('#inp-sexo').val();

    if (cpf.length < 11) {
        messagesHandler('{"action":"modal","content":"Digite o <strong>CPF </strong>","typemsg":"danger"}');
        $('#inp-cpf').focus();
        return;
    } 
    if (id.length == 0 && cpf.length < 11) {
        messagesHandler('{"action":"modal","content":"Selecione um <strong>Paciente </strong>","typemsg":"danger"}');
        return;
    }
    if (Inpsexo != 'M' && Inpsexo != 'F') {
        messagesHandler('{"action":"modal","content":"Selecione o <strong>Sexo </strong>","typemsg":"danger"}');
        $('#inp-sexo').focus();
        return;
    }
   //ajax('Pacientes/cadsus/' + cpf).done(function(paciente){       
       // window.open('http://localhost:8080/sus?cpf=' + encodeURIComponent(cpf) + '&sexo=' + encodeURIComponent(Inpsexo), '_blank');
  // });   
  
   window.open('http://' + window.location.hostname + ':8080/sus?cpf=' + encodeURIComponent(cpf) + '&sexo=' + encodeURIComponent(Inpsexo), '_blank');
      
}

//Gestao Agendas//
function preencherCamposMensal() {
    var idServidor = $('#slct-servidor-reg').val();
    $('#frm-mensal #inp-id-espec').val($('#slct-espec-reg').val() || '');
    $('#frm-mensal #inp-id-servidor').val(idServidor && idServidor !== 'null' ? idServidor : '');
    $('#frm-mensal #inp-mes').val($('#slct-mes-reg').val() || '');
    $('#frm-mensal #inp-ano').val($('#slct-ano-reg').val() || '');
}

function prepararFormularioMensal() {
    preencherCamposMensal();
    // Executa antes do handler global que serializa o formulário.
    $('#frm-mensal #btn-save-mensal')
        .off('click.gestaoAgendaMensal')
        .on('click.gestaoAgendaMensal', preencherCamposMensal);
}

function prepararCalendariosGestaoAgenda() {
    var mesSelecionado = parseInt($('#slct-mes-reg').val(), 10);
    var anoSelecionado = parseInt($('#slct-ano-reg').val(), 10);
    var dataInicial = (mesSelecionado >= 1 && mesSelecionado <= 12 && anoSelecionado > 0)
        ? new Date(anoSelecionado, mesSelecionado - 1, 1)
        : new Date();

    $('#frm-evento .calendar').each(function () {
        var $campo = $(this);
        if (!$campo.data('datepicker')) {
            $campo.datepicker({
                format: 'dd/mm/yyyy',
                todayHighlight: true,
                autoclose: true,
                showOnFocus: true,
                language: 'pt-BR',
                orientation: 'auto right',
                defaultViewDate: dataInicial,
                clearBtn: false,
                todayBtn: 'linked',
                daysOfWeekHighlighted: '0,6'
            });
        }
    });
}

function recarregarMensalGestaoAgenda() {
    var idEspec = $('#slct-espec-reg').val();
    var idServidor = $('#slct-servidor-reg').val() || 'null';
    var mes = $('#slct-mes-reg').val();
    var ano = $('#slct-ano-reg').val();

    if (!idEspec || !mes || !ano) return;

    var url = GLOBAL_URL + 'GestaoAgenda/getMensal/' + idServidor + '/' + idEspec + '/' + mes + '/' + ano;
    $('[name=container-registro-mensal]').stop(true, true).fadeOut(100).load(url, function () {
        prepararFormularioMensal();
        prepararCalendariosGestaoAgenda();
        $(this).fadeIn(100);
    });
}

function respostaGestaoAgendaFoiSucesso(resposta) {
    try {
        var dados = typeof resposta === 'string' ? $.parseJSON(resposta) : resposta;
        return dados && dados.action === 'msg' && dados.typemsg === 'success';
    } catch (e) {
        return false;
    }
}

$(document).on('formSaved.gestaoAgenda', '#frm-mensal', function () {
    recarregarMensalGestaoAgenda();
});

$(document).on('formSaved.gestaoAgenda', '#frm-evento', function (event, resposta) {
    if (respostaGestaoAgendaFoiSucesso(resposta)) {
        recarregarMensalGestaoAgenda();
    }
});

$(function () {
    prepararFormularioMensal();
//
//    // Preview de faltas em tempo real
    function atualizarFaltas() {
        var ame = parseInt($('#inp-vagas-ame').val(), 10) || 0;
        var reg = parseInt($('#inp-vagas-reg').val(), 10) || 0;
        var pres = parseInt($('#inp-presentes').val(), 10) || 0;
        $('#inp-faltas-preview').val(Math.max(0, (ame + reg) - pres));
    }
    $(document).on('input', '#inp-vagas-ame, #inp-vagas-reg, #inp-presentes', atualizarFaltas);
//
//    // Mostra/oculta campo de reagendamento conforme tipo
    $(document).on('change', '#inp-tipo-evento', function () {
        var tipo = $(this).val();
        var exibe = tipo === 'REAGENDAMENTO' || tipo === 'AUSENCIA';
        $('#container-reagend').toggle(exibe);
        $('#container-reagend label').text(
            tipo === 'AUSENCIA' ? 'Data reagendamento' : 'Data reagendamento'
        );
        if (!exibe) $('#inp-dt-reagend').val('');
    });
//
//    // Mostrar/ocultar formulário de novo evento
    $(document).on('click', '#btn-novo-evento', function () {
        $('#frm-evento-container').slideDown(150);
        $(this).hide();
    });
//
    $(document).on('click', '#btn-cancelar-evento', function () {
        $('#frm-evento-container').slideUp(150);
        $('#btn-novo-evento').show();
    });
//
//    // Após salvar (tanto mensal quanto evento), recarrega o container
    setup();
});

// Handlers da GestaoAgenda (o HTML das abas e dos eventos pode ser carregado via .load()).
$(document).off('change', '#slct-espec-reg');
$(document).on('change', '#slct-espec-reg', function () {
    var idEspec = $(this).val();
    var $servidor = $('#slct-servidor-reg');
    $servidor.html('<option value="">Carregando...</option>');
    if (!idEspec) {
        $servidor.html('<option value="">-- Selecione a especialidade --</option>');
        return;
    }
    $.getJSON(GLOBAL_URL + 'GestaoAgenda/getServidoresByEspec/' + idEspec, function (data) {
        var opts = '<option value="">-- Selecione --</option>';
        if (!data.length) opts += '<option value="null">Sem profissional fixo</option>';
        $.each(data, function (i, s) { opts += '<option value="' + s.id + '">' + s.nome + '</option>'; });
        $servidor.html(opts);
    });
});

$(document).off('click', '#btn-buscar-mensal').on('click', '#btn-buscar-mensal', function () {
    var idEspec = $('#slct-espec-reg').val();
    if (!idEspec) { alert('Selecione a especialidade.'); return; }
    var url = GLOBAL_URL + 'GestaoAgenda/getMensal/' + ($('#slct-servidor-reg').val() || 'null') + '/' + idEspec + '/' + $('#slct-mes-reg').val() + '/' + $('#slct-ano-reg').val();
    $('[name=container-registro-mensal]').stop(true, true).fadeOut(100).load(url, function () {
        prepararFormularioMensal();
        prepararCalendariosGestaoAgenda();
        $(this).fadeIn(100);
    });
});

var modoHistoricoAgenda = 'registros';
function buscarHistoricoAgenda() {
    var espec = $('#slct-espec-hist').val() || 'null';
    var servidor = $('#slct-servidor-hist').val() || 'null';
    var url = modoHistoricoAgenda === 'eventos'
        ? GLOBAL_URL + 'GestaoAgenda/getEventosHistorico/' + espec + '/' + servidor + '/null/null/null/null'
        : GLOBAL_URL + 'GestaoAgenda/getHistorico/' + espec + '/' + servidor + '/' + ($('#slct-mes-ini-hist').val() || 'null') + '/' + ($('#slct-ano-ini-hist').val() || 'null') + '/null/null';
    $('[name=container-historico]').stop(true, true).fadeOut(100).load(url, function () { $(this).fadeIn(100); });
}
    $(document).off('click', '#pill-registros, #pill-eventos, #btn-buscar-historico').on('click', '#pill-registros, #pill-eventos, #btn-buscar-historico', function (e) {
    if (this.id !== 'btn-buscar-historico') e.preventDefault();
    if (this.id === 'pill-registros' || this.id === 'pill-eventos') {
        modoHistoricoAgenda = this.id === 'pill-eventos' ? 'eventos' : 'registros';
        $(this).closest('ul').find('li').removeClass('active'); $(this).closest('li').addClass('active');
    }
    buscarHistoricoAgenda();
});

$(document).off('click', '#btn-buscar-indicadores').on('click', '#btn-buscar-indicadores', function () {
    var url = GLOBAL_URL + 'GestaoAgenda/getIndicadores/' + $('#slct-mes-ind').val() + '/' + $('#slct-ano-ind').val();
    $('[name=container-indicadores]').stop(true, true).fadeOut(100).load(url, function () { $(this).fadeIn(100); });
});
//
$(document).on('change', '#slct-espec-reg', function () {
        var idEspec = $(this).val();
        $('#slct-servidor-reg').html('<option value=\"\">Carregando...</option>');

        if (!idEspec) {
            $('#slct-servidor-reg').html('<option value=\"\">-- Selecione a especialidade --</option>');
            return;
        }

        $.getJSON(GLOBAL_URL + 'GestaoAgenda/getServidoresByEspec/' + idEspec, function (data) {
            var opts = '<option value=\"\">-- Selecione --</option>';
            if (data.length === 0) {
                opts += '<option value=\"null\">Sem profissional fixo</option>';
            } else {
                $.each(data, function (i, s) {
                    opts += '<option value=\"' + s.id + '\">' + s.nome + '</option>';
                });
            }
            $('#slct-servidor-reg').html(opts);
        });
    });
    $(document).on('click', '#btn-todos-eventos', function () {
        $('[name=container-historico]').stop(true, true).fadeOut(100).load(
            GLOBAL_URL + 'GestaoAgenda/getTodosEventos',
            function () { $(this).fadeIn(100); }
        );
    });
//
//    // ----------------------------------------
//    // Aba Registro: buscar / carregar formulário
//    // ----------------------------------------
    $(document).on('click', '#btn-buscar-mensal', function () {
        var idEspec    = $('#slct-espec-reg').val();
        var idServidor = $('#slct-servidor-reg').val() || 'null';
        var mes        = $('#slct-mes-reg').val();
        var ano        = $('#slct-ano-reg').val();

        if (!idEspec) {
            alert('Selecione a especialidade.');
            return;
        }

        $('[name=container-registro-mensal]').fadeOut(100, function () {
            $('[name=container-registro-mensal]').load(
                GLOBAL_URL + 'GestaoAgenda/getMensal/' + idServidor + '/' + idEspec + '/' + mes + '/' + ano,
                function () {
                    prepararFormularioMensal();
                    prepararCalendariosGestaoAgenda();
                    $('[name=container-registro-mensal]').fadeIn(100);
                }
            );
        });
    });
//
//    // ----------------------------------------
//    // Aba Histórico: carrega profissionais ao mudar especialidade
//    // ----------------------------------------
    $(document).on('change', '#slct-espec-hist', function () {
        var idEspec = $(this).val();
        if (!idEspec) {
            $('#slct-servidor-hist').html('<option value=\"\">Todos</option>');
            return;
        }
        $.getJSON(GLOBAL_URL + 'GestaoAgenda/getServidoresByEspec/' + idEspec, function (data) {
            var opts = '<option value=\"\">Todos</option>';
            $.each(data, function (i, s) {
                opts += '<option value=\"' + s.id + '\">' + s.nome + '</option>';
            });
            $('#slct-servidor-hist').html(opts);
        });
    });
//
//    // ----------------------------------------
//    // Aba Histórico: buscar registros ou eventos
//    // ----------------------------------------
    var modoHistoricoAgenda = 'registros';
//
    $(document).on('click', '#pill-registros', function (e) {
        e.preventDefault();
        modoHistoricoAgenda = 'registros';
        $(this).closest('ul').find('li').removeClass('active');
        $(this).closest('li').addClass('active');
        buscarHistorico();
    });
//
    $(document).on('click', '#pill-eventos', function (e) {
        e.preventDefault();
        modoHistoricoAgenda = 'eventos';
        $(this).closest('ul').find('li').removeClass('active');
        $(this).closest('li').addClass('active');
        buscarHistorico();
    });
//
    $(document).on('click', '#btn-buscar-historico', function () {
        buscarHistorico();
    });
//
    function buscarHistorico() {
        var idEspec    = $('#slct-espec-hist').val()     || 'null';
        var idServidor = $('#slct-servidor-hist').val()  || 'null';
        var mesIni     = $('#slct-mes-ini-hist').val()   || 'null';
        var anoIni     = $('#slct-ano-ini-hist').val()   || 'null';

        var url;
        if (modoHistoricoAgenda === 'eventos') {
            url = GLOBAL_URL + 'GestaoAgenda/getEventosHistorico/' + idEspec + '/' + idServidor + '/null/null/null/null';
        } else {
            url = GLOBAL_URL + 'GestaoAgenda/getHistorico/' + idEspec + '/' + idServidor + '/' + mesIni + '/' + anoIni + '/null/null';
        }

        $('[name=container-historico]').fadeOut(100, function () {
            $('[name=container-historico]').load(url, function () {
                $('[name=container-historico]').fadeIn(100);
            });
        });
    }
//
//    // ----------------------------------------
//    // Aba Indicadores
//    // ----------------------------------------
    $(document).on('click', '#btn-buscar-indicadores', function () {
        var mes = $('#slct-mes-ind').val();
        var ano = $('#slct-ano-ind').val();

        $('[name=container-indicadores]').fadeOut(100, function () {
            $('[name=container-indicadores]').load(
                GLOBAL_URL + 'GestaoAgenda/getIndicadores/' + mes + '/' + ano,
                function () { $('[name=container-indicadores]').fadeIn(100); }
            );
        });
    });
//
    var agora = new Date();
   $('[name=container-dashboard-agendas]').load(GLOBAL_URL + 'GestaoAgenda/getDashboard/' + (agora.getMonth() + 1) + '/' + agora.getFullYear(),function (response, status, xhr) {
        if (status === 'error') {
            $(this).html(
                '<p class="text-danger">Erro ao carregar a dashboard: ' +
                xhr.status + ' - ' + xhr.statusText + '</p>'
            );
            console.error('Erro dashboard:', xhr.status, xhr.statusText);
        }
    }
);

// Corrige a duplicidade dos handlers antigos das abas de histórico.
$(document).off('click', '#pill-registros');
$(document).off('click', '#pill-eventos');
$(document).off('click', '#btn-buscar-historico');
$(document).on('click', '#pill-registros, #pill-eventos, #btn-buscar-historico', function (e) {
    if (this.id !== 'btn-buscar-historico') e.preventDefault();
    if (this.id === 'pill-registros' || this.id === 'pill-eventos') {
        modoHistoricoAgenda = this.id === 'pill-eventos' ? 'eventos' : 'registros';
        $(this).closest('ul').find('li').removeClass('active');
        $(this).closest('li').addClass('active');
    }
    buscarHistoricoAgenda();
});
