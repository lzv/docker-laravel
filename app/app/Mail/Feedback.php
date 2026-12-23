<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Attachment;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class Feedback extends Mailable
{
    use Queueable, SerializesModels;

    /**
     * Create a new message instance.
     */
    public function __construct(public string $text)
    {
        //
    }

    /**
     * Send the message using the given mailer.
     *
     * @param  \Illuminate\Contracts\Mail\Factory|\Illuminate\Contracts\Mail\Mailer  $mailer
     * @return \Illuminate\Mail\SentMessage|null
     */
    public function send($mailer): void
    {
        if (blank(config('mail.address-for-messages'))) {

            logger()->error("Отправка письма в ".static::class ." при пустой опции mail.address-for-messages. Текст сообщения: ".$this->text);
            return;
        }

        parent::send($mailer);
    }

    /**
     * Get the message envelope.
     */
    public function envelope(): Envelope
    {
        // Нельзя отправлять на другие адреса.
        $this->to = [];
        $this->cc = [];
        $this->bcc = [];

        // Не задан from, т.к. используется глобальный адрес из опции mail.from.
        return new Envelope(
            to: [config('mail.address-for-messages')],
            subject: 'Обратная связь с сайта '.config('app.name'),
        );
    }

    /**
     * Get the message content definition.
     */
    public function content(): Content
    {
        return new Content(
            text: 'mail.feedback',
        );
    }

    /**
     * Get the attachments for the message.
     *
     * @return array<int, Attachment>
     */
    public function attachments(): array
    {
        return [];
    }
}
